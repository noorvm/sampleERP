import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function AddBranch() {
  const { branches, addBranch } = useErp();
  const [name, setName] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Kerala');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');
  const [gstin, setGstin] = useState('');
  const [address, setAddress] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) return;
    const created = addBranch({
      name: name.trim(),
      branchCode: branchCode.trim(),
      city: city.trim(),
      state,
      pincode,
      phone,
      gstin,
      address,
    });
    setNotice(`Branch "${created.name}" (${created.branchCode}) added.`);
    setName('');
    setBranchCode('');
    setCity('');
    setPincode('');
    setPhone('');
    setGstin('');
    setAddress('');
  };

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Add Branch"
      subtitle="Register a new branch with address, GSTIN, and banking metadata"
      kpis={[{ label: 'Active Branches', value: branches.length, icon: Building2 }]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">New Branch Form</div>
          </div>
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="pos-label">Branch Name</label>
              <input className="pos-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Thrissur Branch" />
            </div>
            <div>
              <label className="pos-label">Branch Code</label>
              <input className="pos-input" value={branchCode} onChange={(e) => setBranchCode(e.target.value)} placeholder="e.g. SB-TCR-05" />
            </div>
            <div>
              <label className="pos-label">City</label>
              <input className="pos-input" value={city} onChange={(e) => setCity(e.target.value)} required placeholder="Thrissur" />
            </div>
            <div>
              <label className="pos-label">State</label>
              <input className="pos-input" value={state} onChange={(e) => setState(e.target.value)} />
            </div>
            <div>
              <label className="pos-label">Pincode</label>
              <input className="pos-input" value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="680001" />
            </div>
            <div>
              <label className="pos-label">Phone</label>
              <input className="pos-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 487 240 0000" />
            </div>
            <div>
              <label className="pos-label">GSTIN</label>
              <input className="pos-input" value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="32AABCS..." />
            </div>
            <div>
              <label className="pos-label">Address</label>
              <input className="pos-input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street & landmark" />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Create Branch</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch Name' },
        { key: 'city', label: 'City' },
        { key: 'gstin', label: 'GSTIN' },
      ]}
      rows={branches}
    />
  );
}
