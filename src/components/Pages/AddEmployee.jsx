import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function AddEmployee() {
  const { branches, employees, addEmployee } = useErp();
  const [name, setName] = useState('');
  const [role, setRole] = useState('Staff');
  const [designation, setDesignation] = useState('POS Billing Executive');
  const [department, setDepartment] = useState('Retail Counter');
  const branchId = branches[0]?.id || 'br-main';
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [basicSalary, setBasicSalary] = useState(22000);
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const emp = addEmployee({
      name: name.trim(),
      role,
      designation,
      department,
      branchId,
      phone,
      email,
      basicSalary,
    });
    setNotice(`Employee ${emp.id} (${emp.name}) onboarded.`);
    setName('');
    setPhone('');
    setEmail('');
  };

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Add Employee"
      subtitle="Onboard a new employee and assign role and salary"
      kpis={[{ label: 'Active Staff', value: employees.length, icon: UserPlus }]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">Employee Onboarding Form</div>
          </div>
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="pos-label">Full Name</label>
              <input className="pos-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Employee name" />
            </div>
            <div>
              <label className="pos-label">Role</label>
              <select className="pos-select" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Staff">Staff</option>
                <option value="Accountant">Accountant</option>
                <option value="HR">HR</option>
              </select>
            </div>
            <div>
              <label className="pos-label">Designation</label>
              <input className="pos-input" value={designation} onChange={(e) => setDesignation(e.target.value)} />
            </div>
            <div>
              <label className="pos-label">Department</label>
              <select className="pos-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
                <option value="Retail Counter">Retail Counter</option>
                <option value="Finance & Billing">Finance &amp; Billing</option>
                <option value="Operations">Operations</option>
                <option value="Human Resources">Human Resources</option>
              </select>
            </div>
            <div>
              <label className="pos-label">Phone</label>
              <input className="pos-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98470 00000" />
            </div>
            <div>
              <label className="pos-label">Email</label>
              <input type="email" className="pos-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@skyebyte.in" />
            </div>
            <div>
              <label className="pos-label">Basic Salary (₹)</label>
              <input type="number" className="pos-input" value={basicSalary} onChange={(e) => setBasicSalary(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Add Employee</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'department', label: 'Department' },
      ]}
      rows={employees}
    />
  );
}
