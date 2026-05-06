import { Info } from "lucide-react";

export const InstructionCard = () => {
  return (
    <div className="bg-linear-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-blue-100 rounded-lg shrink-0">
          <Info className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            Payment Workflow
          </h4>
          <ul className="text-xs text-blue-800 space-y-1.5 leading-relaxed">
            <li>• Expand rows to preview time entries</li>
            <li>• Use action menu to exclude worklogs</li>
            <li>• Select multiple for batch processing</li>
            <li>• Review summary before confirming</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
