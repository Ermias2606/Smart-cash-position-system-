import React, { useEffect, useState } from 'react';
import { X, Printer, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';

export interface PrintDocPayload {
  title: string;
  type: 'evacuation' | 'discrepancy' | 'tellerSlip' | 'unfitSchedule' | 'cs4';
  data: any;
}

interface PrintModalProps {
  payload: PrintDocPayload | null;
  onClose: () => void;
}

export const PrintModal: React.FC<PrintModalProps> = ({ payload, onClose }) => {
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    if (payload?.type === 'cs4' && payload.data?.qrText) {
      QRCode.toDataURL(payload.data.qrText, { width: 120, margin: 1 })
        .then(setQrUrl)
        .catch(console.error);
    }
  }, [payload]);

  if (!payload) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl p-6 sm:p-8 shadow-2xl text-slate-900 my-4 max-h-[92vh] flex flex-col">
        {/* Modal Toolbar (hidden on print) */}
        <div className="flex items-center justify-between border-b pb-3 mb-4 no-print">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-base">
            <Printer className="w-5 h-5 text-amber-600" />
            <span>Document Preview &amp; Print</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow"
            >
              <Printer className="w-4 h-4" />
              <span>Print Document</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div className="overflow-y-auto flex-1 pr-1 font-serif text-slate-900 print:overflow-visible">
          {/* 1. Cash Evacuation Order */}
          {payload.type === 'evacuation' && (
            <div className="space-y-4">
              <div className="border-b-2 border-black pb-3 text-center">
                <div className="text-xl font-black text-amber-700 font-sans tracking-wide">
                  SIINQEE BANK (S.C)
                </div>
                <div className="text-xs uppercase font-sans tracking-widest text-slate-600">
                  Head Office Treasury &amp; Cash Management Directorate
                </div>
                <div className="text-base font-bold underline mt-1 font-sans">
                  EMERGENCY CASH EVACUATION DISPATCH REQUEST
                </div>
              </div>

              <div className="text-xs grid grid-cols-2 gap-2 font-mono">
                <div><strong>FROM:</strong> {payload.data.branchName} ({payload.data.branchCode})</div>
                <div><strong>DISTRICT:</strong> {payload.data.district}</div>
                <div><strong>DATE:</strong> {payload.data.dateStr}</div>
                <div><strong>ETHIOPIAN DATE:</strong> {payload.data.ethDateStr}</div>
              </div>

              <div className="p-3 bg-rose-50 border border-rose-300 rounded text-xs leading-relaxed">
                <strong>ALERT:</strong> Physical cash holding in the branch vault has exceeded the
                statutory vault insurance threshold authorized by the Board of Directors.
              </div>

              <table className="w-full border-collapse border border-black text-xs font-mono my-4">
                <tbody>
                  <tr className="border-b border-black">
                    <td className="p-2 border-r border-black font-semibold">Current Physical Holding in Vault</td>
                    <td className="p-2 font-bold text-right">{payload.data.physETB} ETB</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-2 border-r border-black font-semibold">Approved Insurance Holding Limit</td>
                    <td className="p-2 text-right">{payload.data.limitETB} ETB</td>
                  </tr>
                  <tr className="bg-rose-100 font-bold">
                    <td className="p-2 border-r border-black text-rose-800">EXCESS CASH REQUIRING EVACUATION</td>
                    <td className="p-2 text-right text-rose-800 font-black text-sm">{payload.data.excessETB} ETB</td>
                  </tr>
                </tbody>
              </table>

              <p className="text-xs text-slate-700 leading-relaxed">
                Notice is hereby served to immediately dispatch armored bullion transit security escort
                to repatriate the excess physical cash from the branch premises to the Central Cash Depot.
              </p>

              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.cashierName}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Chief Cashier / Custodian</div>
                </div>
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.managerName}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Branch Manager / Operations Supervisor</div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Cash Over / Short Discrepancy Memo */}
          {payload.type === 'discrepancy' && (
            <div className="space-y-4">
              <div className="border-b-2 border-black pb-3 text-center">
                <div className="text-xl font-black text-amber-700 font-sans">SIINQEE BANK (S.C)</div>
                <div className="text-xs uppercase font-sans tracking-widest text-slate-600">
                  Branch Operations &amp; Inspection Division
                </div>
                <div className="text-base font-bold underline mt-1 font-sans">
                  DAILY CASH DISCREPANCY (OVER / SHORT) MEMORANDUM
                </div>
              </div>

              <div className="text-xs grid grid-cols-2 gap-2 font-mono">
                <div><strong>BRANCH:</strong> {payload.data.branchName} ({payload.data.branchCode})</div>
                <div><strong>DATE:</strong> {payload.data.dateStr} ({payload.data.ethDateStr})</div>
                <div>
                  <strong>DISCREPANCY TYPE:</strong>{' '}
                  <span className="font-bold underline text-rose-700">
                    {payload.data.variance < 0 ? 'CASH SHORTAGE' : 'CASH OVERAGE'}
                  </span>
                </div>
                <div><strong>RECORDED TIME:</strong> {new Date().toLocaleTimeString()}</div>
              </div>

              <table className="w-full border-collapse border border-black text-xs font-mono my-4">
                <tbody>
                  <tr className="border-b border-black">
                    <td className="p-2 border-r border-black">General Ledger (GL) Closing Balance</td>
                    <td className="p-2 font-bold text-right">{payload.data.glClosing} ETB</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-2 border-r border-black">Physical Vault Verified Count</td>
                    <td className="p-2 font-bold text-right">{payload.data.physETB} ETB</td>
                  </tr>
                  <tr className="bg-rose-50 font-bold">
                    <td className="p-2 border-r border-black text-rose-800">UNRECONCILED DISCREPANCY AMOUNT</td>
                    <td className="p-2 text-right text-rose-800 font-black text-sm">
                      {payload.data.absVariance} ETB
                    </td>
                  </tr>
                </tbody>
              </table>

              <p className="text-xs text-slate-700 leading-relaxed">
                In compliance with bank operational policy, an immediate joint recount was executed by the
                Chief Cashier and Branch Supervisor. This discrepancy voucher is forwarded to the District Internal
                Audit Directorate.
              </p>

              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.cashierName}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Cash Custodian Signature</div>
                </div>
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.managerName}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Supervisor Approval Signature</div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Teller Handover Slip */}
          {payload.type === 'tellerSlip' && (
            <div className="space-y-4">
              <div className="border-b-2 border-black pb-3 text-center">
                <div className="text-xl font-black text-amber-700 font-sans">SIINQEE BANK (S.C)</div>
                <div className="text-sm font-bold uppercase font-sans">
                  TELLER / ATM CASH CLEARING &amp; HANDOVER SLIP
                </div>
              </div>

              <div className="text-xs grid grid-cols-2 gap-2 font-mono">
                <div><strong>TERMINAL:</strong> {payload.data.teller.id}</div>
                <div><strong>OPERATOR:</strong> {payload.data.teller.name}</div>
                <div><strong>DATE:</strong> {payload.data.dateStr}</div>
                <div><strong>E.C. DATE:</strong> {payload.data.ethDateStr}</div>
              </div>

              <table className="w-full border-collapse border border-black text-xs font-mono my-4">
                <tbody>
                  <tr className="border-b border-black">
                    <td className="p-2 border-r border-black">Morning Advance from Vault (Cash Disbursed)</td>
                    <td className="p-2 font-bold text-right">{payload.data.advanceETB} ETB</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-2 border-r border-black">Evening Turn-In to Vault (Cash Returned)</td>
                    <td className="p-2 font-bold text-right">{payload.data.turninETB} ETB</td>
                  </tr>
                  <tr className="bg-slate-100 font-bold">
                    <td className="p-2 border-r border-black">Net Cash Handover Position</td>
                    <td className="p-2 text-right font-black text-sm">{payload.data.netETB} ETB</td>
                  </tr>
                </tbody>
              </table>

              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.teller.name}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Teller / Custodian Signature</div>
                </div>
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.cashierName}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Chief Vault Cashier Signature</div>
                </div>
              </div>
            </div>
          )}

          {/* 4. NBE Soiled / Mutilated Schedule */}
          {payload.type === 'unfitSchedule' && (
            <div className="space-y-4">
              <div className="border-b-2 border-black pb-3 text-center">
                <div className="text-xl font-black text-amber-700 font-sans">SIINQEE BANK (S.C)</div>
                <div className="text-xs font-sans text-slate-600 uppercase">
                  National Bank of Ethiopia Clean Money Directive
                </div>
                <div className="text-base font-bold underline mt-1 font-sans">
                  MUTILATED &amp; SOILED CURRENCY REPATRIATION SCHEDULE
                </div>
              </div>

              <div className="text-xs grid grid-cols-2 gap-2 font-mono">
                <div><strong>BRANCH:</strong> {payload.data.branchName} ({payload.data.branchCode})</div>
                <div><strong>DISTRICT:</strong> {payload.data.district}</div>
                <div><strong>DATE:</strong> {payload.data.dateStr} ({payload.data.ethDateStr})</div>
                <div><strong>CONSIGNMENT:</strong> Special Repatriation Batch</div>
              </div>

              <table className="w-full border-collapse border border-black text-xs font-mono my-4">
                <thead>
                  <tr className="bg-slate-100 border-b border-black">
                    <th className="p-2 border-r border-black text-left">Denomination</th>
                    <th className="p-2 text-right">Mutilated Holding (ETB)</th>
                  </tr>
                </thead>
                <tbody>
                  {payload.data.rows.map((r: any) => (
                    <tr key={r.label} className="border-b border-black">
                      <td className="p-2 border-r border-black font-semibold">ETB {r.label}</td>
                      <td className="p-2 text-right font-bold">{r.amountETB} ETB</td>
                    </tr>
                  ))}
                  <tr className="bg-amber-100 font-black">
                    <td className="p-2 border-r border-black">TOTAL REPATRIATION CONSIGNMENT</td>
                    <td className="p-2 text-right text-sm">{payload.data.totalETB} ETB</td>
                  </tr>
                </tbody>
              </table>

              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.cashierName}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Cash Custodian Preparation</div>
                </div>
                <div>
                  <div className="border-t border-black pt-1 font-sans font-bold">
                    {payload.data.managerName}
                  </div>
                  <div className="text-[11px] text-slate-600 font-sans">Branch Manager Certification</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
