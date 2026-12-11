import React, { useState } from 'react';
import { Check, Plus, UserCheck, X } from 'lucide-react';
import type { StaffMember, StoreSettings } from '../types';
import { formatCurrency, formatShortDate } from '../utils/format';

interface StaffPageProps {
  staff: StaffMember[];
  activeCashierId: string;
  settings: StoreSettings;
  onSelectActiveCashier: (staffId: string) => void;
  onUpdateStatus: (staffId: string, status: StaffMember['status']) => void;
  onAddStaff: (member: Omit<StaffMember, 'id' | 'salesCount' | 'revenueProcessed' | 'joinedDate'>) => void;
}

export const StaffPage: React.FC<StaffPageProps> = ({
  staff,
  activeCashierId,
  settings,
  onSelectActiveCashier,
  onUpdateStatus,
  onAddStaff,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffMember['role']>('Shift Cashier');
  const [phone, setPhone] = useState('+234 ');
  const [email, setEmail] = useState('');

  const sym = settings.currencySymbol;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddStaff({
      name: name.trim(),
      role,
      status: 'On Duty',
      phone: phone.trim() || '+234 800 000 0000',
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@quickpos.ng`,
    });
    setName('');
    setPhone('+234 ');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
            Staff & Cashier Performance
          </h1>
          <p className="text-sm text-[#6B574B] mt-1">
            Manage store team shift statuses, sales totals, and switch the active POS terminal cashier.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Staff Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {staff.map((member) => {
          const isCurrent = member.id === activeCashierId;
          const initials = member.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <div
              key={member.id}
              className={`rounded-2xl bg-[#FFFDF9] border p-5 flex flex-col justify-between gap-5 transition-colors ${
                isCurrent ? 'border-[#C44D18]' : 'border-[#E5DBCE]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                        isCurrent
                          ? 'bg-[#C44D18] text-white'
                          : 'bg-[#EFE6D8] text-[#3D2C22]'
                      }`}
                    >
                      {initials}
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-[#241710]">
                        {member.name}
                      </h2>
                      <p className="text-xs text-[#6B574B]">
                        {member.role} · Joined {formatShortDate(member.joinedDate)}
                      </p>
                    </div>
                  </div>

                  <select
                    aria-label={`Shift status for ${member.name}`}
                    value={member.status}
                    onChange={(e) =>
                      onUpdateStatus(member.id, e.target.value as StaffMember['status'])
                    }
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                      member.status === 'On Duty'
                        ? 'bg-[#EDF7F1] text-[#1E7A4C] border-[#CBE5D5]'
                        : member.status === 'On Break'
                        ? 'bg-[#FDF3E7] text-[#B86314] border-[#F0D7B8]'
                        : 'bg-[#F4EDE2] text-[#6B574B] border-[#DFD3C3]'
                    }`}
                  >
                    <option value="On Duty">On Duty</option>
                    <option value="On Break">On Break</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>

                <div className="text-xs text-[#5C493E] space-y-1">
                  <p className="font-mono tabular-nums">{member.phone}</p>
                  <p>{member.email}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#EFE7DB]">
                  <div>
                    <p className="text-xs text-[#7D6A5C]">Orders Processed</p>
                    <p className="font-mono text-lg font-bold text-[#241710] tabular-nums mt-0.5">
                      {member.salesCount}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#7D6A5C]">Total Sales</p>
                    <p className="font-mono text-lg font-bold text-[#C44D18] tabular-nums mt-0.5">
                      {formatCurrency(member.revenueProcessed, sym)}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectActiveCashier(member.id)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  isCurrent
                    ? 'bg-[#241710] text-white'
                    : 'bg-[#F4EDE2] hover:bg-[#E7DCCD] text-[#241710]'
                }`}
              >
                {isCurrent ? (
                  <>
                    <Check className="w-4 h-4" />
                    Active Terminal Cashier
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    Switch to Cashier
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add Staff Member"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0D3]">
              <h2 className="font-display text-lg font-bold text-[#241710]">Add Staff Member</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B574B] hover:bg-[#F3ECE1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Chidi Nwachukwu"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffMember['role'])}
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                >
                  <option value="Shift Cashier">Shift Cashier</option>
                  <option value="Senior Cashier">Senior Cashier</option>
                  <option value="Sales Associate">Sales Associate</option>
                  <option value="Inventory Lead">Inventory Lead</option>
                  <option value="Store Manager">Store Manager</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@quickpos.ng"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F7F1E7] border-t border-[#E8DFD3]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-[#3D2C22] bg-[#FFFDF9] border border-[#DDD0BF] rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#C44D18] hover:bg-[#A83E10] rounded-xl"
              >
                Add Team Member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
