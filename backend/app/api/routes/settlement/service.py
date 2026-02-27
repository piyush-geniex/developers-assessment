import logging
import uuid
from datetime import UTC, date, datetime, timedelta
from typing import Any

from sqlmodel import Session, select

from app.models import Record

logger = logging.getLogger(__name__)


class SettlementService:
    @staticmethod
    def _parse_date(v: Any) -> date | None:
        if v is None:
            return None
        if isinstance(v, date) and not isinstance(v, datetime):
            return v
        if isinstance(v, datetime):
            return v.date()
        if isinstance(v, str):
            try:
                return date.fromisoformat(v)
            except ValueError:
                return None
        return None

    @staticmethod
    def _rec_date(r: Record, key: str) -> date:
        d = SettlementService._parse_date(r.data.get(key))
        if d is not None:
            return d
        return r.created_at.date()

    @staticmethod
    def _default_period() -> tuple[date, date]:
        today = datetime.now(UTC).date()
        first_of_this_month = today.replace(day=1)
        prev_month_end = first_of_this_month - timedelta(days=1)
        prev_month_start = prev_month_end.replace(day=1)
        return prev_month_start, prev_month_end

    @staticmethod
    def _worklog_amt(
        segs: list[Record], adjs: list[Record], p_s: date, p_e: date
    ) -> float:
        ttl = 0.0
        for s in segs:
            d = SettlementService._rec_date(s, "work_date")
            if d < p_s or d > p_e:
                continue
            try:
                hrs = float(s.data.get("hours", 0))
                rt = float(s.data.get("hourly_rate", 0))
            except (TypeError, ValueError):
                continue
            ttl += hrs * rt
        for a in adjs:
            d = SettlementService._rec_date(a, "effective_date")
            if d < p_s or d > p_e:
                continue
            try:
                v = float(a.data.get("amount", 0))
            except (TypeError, ValueError):
                continue
            ttl += v
        return ttl

    @staticmethod
    def list_all_worklogs(
        session: Session, rmtnc_sts: str | None
    ) -> list[dict[str, Any]]:
        wls = session.exec(select(Record).where(Record.type == "worklog")).all()
        segs = session.exec(select(Record).where(Record.type == "segment")).all()
        adjs = session.exec(select(Record).where(Record.type == "adjustment")).all()
        pts = session.exec(select(Record).where(Record.type == "payout_attempt")).all()

        # Only remittances that have at least one successful payout attempt
        # are treated as actually remitted.
        rmtd_rmtnc_ids: set[uuid.UUID] = set()
        for p in pts:
            if p.parent_id is None:
                continue
            if str(p.data.get("status")) == "SUCCESS":
                rmtd_rmtnc_ids.add(p.parent_id)

        allocs = session.exec(
            select(Record).where(Record.type == "allocation", Record.parent_id != None)  # noqa: E711
        ).all()

        rmtd_by_wl: dict[uuid.UUID, float] = {}
        for a in allocs:
            if a.parent_id is None or a.parent_id not in rmtd_rmtnc_ids:
                continue
            w_id_v = a.data.get("worklog_id")
            try:
                w_id = uuid.UUID(str(w_id_v))
            except (TypeError, ValueError):
                continue
            try:
                amt = float(a.data.get("amount", 0))
            except (TypeError, ValueError):
                continue
            rmtd_by_wl[w_id] = rmtd_by_wl.get(w_id, 0.0) + amt

        segs_by_wl: dict[uuid.UUID, list[Record]] = {}
        for s in segs:
            if s.parent_id is None:
                continue
            segs_by_wl.setdefault(s.parent_id, []).append(s)

        adjs_by_wl: dict[uuid.UUID, list[Record]] = {}
        for a in adjs:
            if a.parent_id is None:
                continue
            adjs_by_wl.setdefault(a.parent_id, []).append(a)

        # For listing, show "all time" by using a wide range.
        p_s = date(1970, 1, 1)
        p_e = date(9999, 12, 31)

        out: list[dict[str, Any]] = []
        for wl in wls:
            amt = SettlementService._worklog_amt(
                segs_by_wl.get(wl.id, []), adjs_by_wl.get(wl.id, []), p_s, p_e
            )
            rmtd = rmtd_by_wl.get(wl.id, 0.0)
            out_amt = amt - rmtd
            sts = "REMITTED" if out_amt <= 0 else "UNREMITTED"
            if rmtnc_sts and rmtnc_sts != sts:
                continue
            out.append(
                {
                    "id": wl.id,
                    "user_id": wl.user_id,
                    "amount": amt,
                    "remitted_amount": rmtd,
                    "outstanding_amount": out_amt,
                    "remittance_status": sts,
                }
            )
        return out

    @staticmethod
    def generate_remittances_for_all_users(
        session: Session, p_s: date | None, p_e: date | None
    ) -> list[dict[str, Any]]:
        if p_s is None or p_e is None:
            d_s, d_e = SettlementService._default_period()
            p_s = p_s or d_s
            p_e = p_e or d_e

        wls = session.exec(select(Record).where(Record.type == "worklog")).all()
        segs = session.exec(select(Record).where(Record.type == "segment")).all()
        adjs = session.exec(select(Record).where(Record.type == "adjustment")).all()

        segs_by_wl: dict[uuid.UUID, list[Record]] = {}
        for s in segs:
            if s.parent_id is None:
                continue
            segs_by_wl.setdefault(s.parent_id, []).append(s)

        adjs_by_wl: dict[uuid.UUID, list[Record]] = {}
        for a in adjs:
            if a.parent_id is None:
                continue
            adjs_by_wl.setdefault(a.parent_id, []).append(a)

        wls_by_usr: dict[uuid.UUID, list[Record]] = {}
        for wl in wls:
            if wl.user_id is None:
                continue
            wls_by_usr.setdefault(wl.user_id, []).append(wl)

        out: list[dict[str, Any]] = []

        for u_id, u_wls in wls_by_usr.items():
            try:
                rmtncs = session.exec(
                    select(Record).where(Record.type == "remittance", Record.user_id == u_id)
                ).all()
                pts = session.exec(
                    select(Record).where(Record.type == "payout_attempt", Record.user_id == u_id)
                ).all()

                # Successful payout attempts for this user in this period
                success_rmtnc_ids_in_p: set[uuid.UUID] = set()
                for p in pts:
                    if p.parent_id is None:
                        continue
                    r = next((x for x in rmtncs if x.id == p.parent_id), None)
                    if r is None:
                        continue
                    r_p_s = SettlementService._parse_date(r.data.get("period_start"))
                    r_p_e = SettlementService._parse_date(r.data.get("period_end"))
                    if r_p_s != p_s or r_p_e != p_e:
                        continue
                    if str(p.data.get("status")) == "SUCCESS":
                        success_rmtnc_ids_in_p.add(r.id)

                allocs = []
                if success_rmtnc_ids_in_p:
                    allocs = session.exec(
                        select(Record).where(
                            Record.type == "allocation",
                            Record.parent_id.in_(success_rmtnc_ids_in_p),
                        )
                    ).all()

                rmtd_by_wl: dict[uuid.UUID, float] = {}
                for a in allocs:
                    if a.parent_id is None:
                        continue
                    w_id_v = a.data.get("worklog_id")
                    try:
                        w_id = uuid.UUID(str(w_id_v))
                    except (TypeError, ValueError):
                        continue
                    try:
                        amt = float(a.data.get("amount", 0))
                    except (TypeError, ValueError):
                        continue
                    rmtd_by_wl[w_id] = rmtd_by_wl.get(w_id, 0.0) + amt

                wl_amts: list[tuple[Record, float]] = []
                ttl = 0.0
                for wl in u_wls:
                    amt = SettlementService._worklog_amt(
                        segs_by_wl.get(wl.id, []), adjs_by_wl.get(wl.id, []), p_s, p_e
                    )
                    rmtd = rmtd_by_wl.get(wl.id, 0.0)
                    out_amt = amt - rmtd
                    if abs(out_amt) < 0.000001:
                        continue
                    wl_amts.append((wl, out_amt))
                    ttl += out_amt

                if abs(ttl) < 0.000001:
                    continue

                # Start remittance as pending; final status is determined by payout attempt.
                rmtnc = Record(
                    type="remittance",
                    user_id=u_id,
                    data={
                        "period_start": p_s.isoformat(),
                        "period_end": p_e.isoformat(),
                        "amount": ttl,
                        "status": "PENDING",
                    },
                )
                session.add(rmtnc)
                session.commit()

                for wl, a_amt in wl_amts:
                    al = Record(
                        type="allocation",
                        user_id=u_id,
                        parent_id=rmtnc.id,
                        data={"worklog_id": str(wl.id), "amount": a_amt},
                    )
                    session.add(al)
                    session.commit()

                # For simplicity, treat positive/zero amounts as successful payouts
                # and negative amounts (clawbacks) as failed payout attempts to
                # demonstrate failure handling.
                payout_status = "SUCCESS" if ttl >= 0 else "FAILED"

                p = Record(
                    type="payout_attempt",
                    user_id=u_id,
                    parent_id=rmtnc.id,
                    data={"status": payout_status},
                )
                session.add(p)
                # Update remittance status based on payout result.
                rmtnc.data["status"] = "REMITTED" if payout_status == "SUCCESS" else "FAILED"
                session.add(rmtnc)
                session.commit()

                out.append(
                    {
                        "id": rmtnc.id,
                        "user_id": u_id,
                        "period_start": p_s,
                        "period_end": p_e,
                        "amount": ttl,
                        "status": rmtnc.data.get("status", "PENDING"),
                    }
                )
            except Exception as e:
                logger.exception("Failed to generate remittance for user %s: %s", u_id, e)
                continue

        return out

