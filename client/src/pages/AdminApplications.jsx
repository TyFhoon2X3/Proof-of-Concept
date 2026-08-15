import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';
import THAI_BANKS from '../constants/banks';



function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ----------------------------------------
  // Filters & Search
  // ----------------------------------------
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);


  // ----------------------------------------
  // Pagination
  // ----------------------------------------
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // ----------------------------------------
  // Form Modal (Add / Edit / Status)
  // ----------------------------------------
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [currentAppId, setCurrentAppId] = useState(null);


  const initialFormState = {
    student_id: '',
    full_name: '',
    faculty_major: '',
    year_level: '1',
    gpax: '',
    email: '',
    scholarship_type_id: '',
    requested_amount: '',
    bank_name: '',
    bank_account_number: '',
    reason: '',

    pdpa_consent: true, // For admin add, assume true or hide
  };
  const [form, setForm] = useState(initialFormState);

  const [statusForm, setStatusForm] = useState({ status: '', note: '' });

  useEffect(() => {
    fetchApplications();
  }, [showDeleted]);

  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/scholarship-applications?includeDeleted=${showDeleted}`);
      setApplications(res.data);
    } catch (err) {

      console.error('Error fetching applications:', err);
      setError('ไม่สามารถดึงข้อมูลรายการคำขอทุนได้');
    } finally {
      setLoading(false);
    }
  };

  const fetchTypes = async () => {
    try {
      const res = await api.get('/scholarship-types');
      setTypes(res.data);
    } catch (err) {
      console.error('Error fetching types:', err);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Filtered applications
  const filteredApps = [...applications]
    .sort((a, b) => Number(a.id) - Number(b.id))
    .filter((app) => {
      const matchSearch =
        app.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.student_id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = filterStatus ? app.status === filterStatus : true;
      const matchType = filterType ? app.scholarship_type_id.toString() === filterType : true;
      return matchSearch && matchStatus && matchType;
    });

  const totalPages = Math.ceil(filteredApps.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredApps.slice(indexOfFirstItem, indexOfLastItem);

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) setCurrentPage(pageNumber);
  };

  // Form Handlers
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const openAddForm = () => {
    setIsEdit(false);
    setForm({ ...initialFormState, scholarship_type_id: types.length > 0 ? types[0].id : '' });
    setShowForm(true);
  };

  const openViewModal = (app) => {
    setSelectedApp(app);
    setShowViewModal(true);
  };

  const openEditForm = (app) => {

    setIsEdit(true);
    setCurrentAppId(app.id);
    setForm({
      student_id: app.student_id,
      full_name: app.full_name,
      faculty_major: app.faculty_major,
      year_level: app.year_level,
      gpax: app.gpax,
      email: app.email,
      scholarship_type_id: app.scholarship_type_id,
      requested_amount: app.requested_amount,
      bank_name: app.bank_name || '',
      bank_account_number: app.bank_account_number,
      reason: app.reason,

      pdpa_consent: true,
    });
    setShowForm(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await api.put(`/scholarship-applications/${currentAppId}`, form);
        Swal.fire('สำเร็จ', 'อัปเดตข้อมูลเรียบร้อยแล้ว', 'success');
      } else {
        await api.post('/scholarship-applications', form);
        Swal.fire('สำเร็จ', 'เพิ่มข้อมูลเรียบร้อยแล้ว', 'success');
      }
      setShowForm(false);
      fetchApplications();
    } catch (err) {
      Swal.fire('ข้อผิดพลาด', err.response?.data?.message || 'เกิดข้อผิดพลาด', 'error');
    }
  };


  const handleDelete = async (id, status) => {
    if (status !== 'PENDING') {
      Swal.fire('ไม่สามารถลบได้', 'สามารถลบได้เฉพาะคำขอที่อยู่ในสถานะ "รอพิจารณา" เท่านั้น', 'warning');
      return;
    }
    
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ว่าต้องการลบคำขอนี้?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ใช่, ลบเลย',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#e53e3e',
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/scholarship-applications/${id}`);
        Swal.fire('ลบสำเร็จ', 'ลบข้อมูลเรียบร้อยแล้ว', 'success');
        fetchApplications();
      } catch (err) {
        Swal.fire('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการลบข้อมูล', 'error');
      }
    }
  };


  const handleRestore = async (id) => {
    const result = await Swal.fire({
      title: 'ยืนยันการกู้คืน',
      text: 'คุณแน่ใจหรือไม่ว่าต้องการกู้คืนคำขอนี้?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ใช่, กู้คืน',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#3182ce',
    });

    if (result.isConfirmed) {
      try {
        await api.patch(`/scholarship-applications/${id}/restore`);
        Swal.fire('สำเร็จ', 'กู้คืนข้อมูลเรียบร้อยแล้ว', 'success');
        fetchApplications();
      } catch (err) {
        Swal.fire('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการกู้คืนข้อมูล', 'error');
      }
    }
  };


  const openStatusModal = (app) => {
    setCurrentAppId(app.id);
    setStatusForm({ status: app.status, note: app.remarks || '' });
    setShowStatusModal(true);
  };


  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/scholarship-applications/${currentAppId}/status`, statusForm);
      Swal.fire('สำเร็จ', 'เปลี่ยนสถานะเรียบร้อยแล้ว', 'success');
      setShowStatusModal(false);
      fetchApplications();
    } catch (err) {
      Swal.fire('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการเปลี่ยนสถานะ', 'error');
    }
  };


  const renderStatusBadge = (status) => {
    const map = {
      APPROVED: { label: 'อนุมัติแล้ว', bg: '#c6f6d5', color: '#22543d' },
      REJECTED: { label: 'ไม่อนุมัติ', bg: '#fed7d7', color: '#742a2a' },
      PENDING: { label: 'รอพิจารณา', bg: '#feebc8', color: '#744210' },
    };
    const config = map[status] || { label: status, bg: '#edf2f7', color: '#4a5568' };
    return (
      <span style={{ padding: '0.35rem 0.75rem', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold', backgroundColor: config.bg, color: config.color, display: 'inline-block' }}>
        {config.label}
      </span>
    );
  };

  const renderDeletedBadge = () => (
    <span style={{ padding: '0.2rem 0.5rem', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 'bold', backgroundColor: '#e2e8f0', color: '#718096', marginLeft: '0.5rem' }}>
      ลบแล้ว
    </span>
  );


  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.kicker}>Admin Panel</div>
          <h2 style={styles.title}>📋 จัดการคำขอทุนการศึกษา</h2>
        </div>
        <button onClick={openAddForm} style={styles.primaryBtn}>+ เพิ่มคำขอใหม่</button>
      </div>

      <div style={styles.filterCard}>
        <input type="text" placeholder="ค้นหาชื่อ หรือ รหัสนักศึกษา..." value={searchTerm} onChange={handleSearchChange} style={styles.input} />
        <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }} style={styles.input}>
          <option value="">ทุกสถานะ</option>
          <option value="PENDING">รอพิจารณา</option>
          <option value="APPROVED">อนุมัติแล้ว</option>
          <option value="REJECTED">ไม่อนุมัติ</option>
        </select>
        <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }} style={styles.input}>
          <option value="">ทุกประเภททุน</option>
          {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem', color: '#4a5568', fontWeight: '600' }}>
          <input type="checkbox" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: '#1d4ed8' }} />
          แสดงรายการที่ถูกลบ
        </label>
      </div>


      {loading ? (
        <p style={{ textAlign: 'center' }}>กำลังโหลด...</p>
      ) : (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>เลขที่คำขอ</th>
                  <th style={styles.th}>ชื่อ - รหัสนักศึกษา</th>
                  <th style={styles.th}>ประเภททุน</th>
                  <th style={{ ...styles.th, textAlign: 'right' }}>จำนวนเงินที่ขอ</th>
                  <th style={{ ...styles.th, textAlign: 'center' }}>สถานะ</th>
                  <th style={{ ...styles.th, textAlign: 'center' }}>วันที่ยื่น</th>
                  <th style={{ ...styles.th, textAlign: 'center' }}>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.length > 0 ? (
                  currentItems.map((item) => (
                    <tr key={item.id} style={styles.tbodyRow}>
                      <td style={styles.td}><strong>#{String(item.id).padStart(5, '0')}</strong></td>
                      <td style={styles.td}>
                        <div style={{ fontWeight: 'bold', color: item.deleted_at ? '#a0aec0' : 'inherit' }}>
                          {item.full_name}
                          {item.deleted_at && renderDeletedBadge()}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#718096' }}>รหัส: {item.student_id}</div>
                      </td>

                      <td style={styles.td}>{item.scholarship_type_name}</td>
                      <td style={{ ...styles.td, textAlign: 'right', fontWeight: 'bold' }}>{Number(item.requested_amount).toLocaleString()} บาท</td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>
                        <div style={{ cursor: item.deleted_at ? 'default' : 'pointer', opacity: item.deleted_at ? 0.6 : 1 }} onClick={() => !item.deleted_at && openStatusModal(item)}>
                          {renderStatusBadge(item.status)}
                          {!item.deleted_at && <div style={{ fontSize: '0.75rem', color: '#3182ce', marginTop: '4px' }}>คลิกเพื่อเปลี่ยน</div>}
                        </div>
                      </td>

                      <td style={{ ...styles.td, textAlign: 'center' }}>{new Date(item.created_at).toLocaleDateString('th-TH')}</td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>
                        {item.deleted_at ? (
                          <button onClick={() => handleRestore(item.id)} style={styles.restoreBtn}>กู้คืน</button>
                        ) : (
                          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                            <button onClick={() => openViewModal(item)} style={styles.viewBtn}>ดู</button>
                            <button onClick={() => openEditForm(item)} style={styles.editBtn}>แก้ไข</button>
                            <button onClick={() => handleDelete(item.id, item.status)} style={styles.deleteBtn}>ลบ</button>
                          </div>
                        )}
                      </td>

                    </tr>

                  ))
                ) : (
                  <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>ไม่พบข้อมูลคำขอทุน</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div style={styles.paginationContainer}>
            <div>แสดง {filteredApps.length === 0 ? 0 : indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredApps.length)} จาก {filteredApps.length} รายการ</div>
            <div style={styles.paginationBtnGroup}>
              <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} style={styles.pageBtn}>◀ ก่อนหน้า</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button key={pageNum} onClick={() => goToPage(pageNum)} style={{ ...styles.pageBtn, backgroundColor: currentPage === pageNum ? '#3182ce' : '#ffffff', color: currentPage === pageNum ? '#ffffff' : '#2d3748' }}>{pageNum}</button>
              ))}
              <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} style={styles.pageBtn}>ถัดไป ▶</button>
            </div>
          </div>
        </>
      )}

      {/* View Modal */}
      {showViewModal && selectedApp && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0 }}>รายละเอียดคำขอทุน: #{String(selectedApp.id).padStart(5, '0')}</h3>
              <button onClick={() => setShowViewModal(false)} style={styles.closeBtn}>✕</button>
            </div>
            
            <div style={styles.detailGrid}>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>สถานะปัจจุบัน</span>
                <span>{renderStatusBadge(selectedApp.status)}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>หมายเหตุ (จากแอดมิน)</span>
                <span style={{ color: selectedApp.remarks ? '#2d3748' : '#a0aec0' }}>{selectedApp.remarks || 'ไม่มีหมายเหตุ'}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>ชื่อ - นามสกุล</span>
                <span>{selectedApp.full_name}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>รหัสนักศึกษา</span>
                <span>{selectedApp.student_id}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>คณะ / สาขาวิชา</span>
                <span>{selectedApp.faculty_major}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>ชั้นปี</span>
                <span>ปี {selectedApp.year_level}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>เกรดเฉลี่ย (GPAX)</span>
                <span>{selectedApp.gpax}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>อีเมลติดต่อ</span>
                <span>{selectedApp.email}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>ประเภททุนที่ขอ</span>
                <span>{selectedApp.scholarship_type_name}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>จำนวนเงินที่ขอ</span>
                <span style={{ fontWeight: 'bold', color: '#2b6cb0' }}>{Number(selectedApp.requested_amount).toLocaleString()} บาท</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>ธนาคาร และ เลขที่บัญชี</span>
                <span>{selectedApp.bank_name} - {selectedApp.bank_account_number}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>วันที่ยื่นคำขอ</span>

                <span>{new Date(selectedApp.created_at).toLocaleString('th-TH')}</span>
              </div>
              <div style={{ ...styles.detailItem, gridColumn: 'span 2' }}>
                <span style={styles.detailLabel}>เหตุผลความจำเป็น</span>
                <div style={{ padding: '0.8rem', backgroundColor: '#f7fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '0.4rem', whiteSpace: 'pre-line' }}>
                  {selectedApp.reason}
                </div>
              </div>
              <div style={{ ...styles.detailItem, gridColumn: 'span 2' }}>
                <span style={styles.detailLabel}>เหตุผลความจำเป็น</span>
                <div style={{ padding: '0.8rem', backgroundColor: '#f7fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '0.4rem', whiteSpace: 'pre-line' }}>
                  {selectedApp.remarks || 'ไม่มีหมายเหตุจากแอดมิน'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button onClick={() => setShowViewModal(false)} style={styles.cancelBtn}>ปิด</button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal (Add / Edit) */}

      {showForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0 }}>{isEdit ? 'แก้ไขคำขอทุน' : 'เพิ่มคำขอทุน'}</h3>
              <button onClick={() => setShowForm(false)} style={styles.closeBtn}>✕</button>
            </div>
            <form onSubmit={handleFormSubmit} style={styles.formGrid}>
              <div><label style={styles.label}>รหัสนักศึกษา *</label><input type="text" name="student_id" value={form.student_id} onChange={handleFormChange} required style={styles.input} /></div>
              <div><label style={styles.label}>ชื่อ-นามสกุล *</label><input type="text" name="full_name" value={form.full_name} onChange={handleFormChange} required style={styles.input} /></div>
              <div><label style={styles.label}>คณะ / สาขาวิชา *</label><input type="text" name="faculty_major" value={form.faculty_major} onChange={handleFormChange} required style={styles.input} /></div>
              <div>
                <label style={styles.label}>ชั้นปี *</label>
                <select name="year_level" value={form.year_level} onChange={handleFormChange} style={styles.input}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(y => <option key={y} value={y}>ชั้นปีที่ {y}</option>)}
                </select>
              </div>
              <div><label style={styles.label}>GPAX *</label><input type="number" step="0.01" name="gpax" value={form.gpax} onChange={handleFormChange} required style={styles.input} /></div>
              <div><label style={styles.label}>อีเมล *</label><input type="email" name="email" value={form.email} onChange={handleFormChange} required style={styles.input} /></div>
              <div>
                <label style={styles.label}>ประเภททุน *</label>
                <select name="scholarship_type_id" value={form.scholarship_type_id} onChange={handleFormChange} style={styles.input}>
                  {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div><label style={styles.label}>จำนวนเงิน *</label><input type="number" name="requested_amount" value={form.requested_amount} onChange={handleFormChange} required style={styles.input} /></div>
              <div><label style={styles.label}>ชื่อธนาคาร *</label><select name="bank_name" value={form.bank_name} onChange={handleFormChange} required style={styles.input}><option value="">เลือกธนาคาร...</option>{THAI_BANKS.map((bank) => (<option key={bank} value={bank}>{bank}</option>))}</select></div>

              <div><label style={styles.label}>เลขที่บัญชี *</label><input type="text" name="bank_account_number" value={form.bank_account_number} onChange={handleFormChange} required style={styles.input} /></div>
              <div style={{ gridColumn: 'span 2' }}><label style={styles.label}>เหตุผล *</label><textarea name="reason" value={form.reason} onChange={handleFormChange} required rows="3" style={{...styles.input, resize: 'vertical'}} /></div>

              
              <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowForm(false)} style={styles.cancelBtn}>ยกเลิก</button>
                <button type="submit" style={styles.primaryBtn}>{isEdit ? 'บันทึกการเปลี่ยนแปลง' : 'บันทึก'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {showStatusModal && (
        <div style={styles.modalOverlay}>
          <div style={{ ...styles.modalContent, maxWidth: '400px' }}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0 }}>เปลี่ยนสถานะคำขอ</h3>
              <button onClick={() => setShowStatusModal(false)} style={styles.closeBtn}>✕</button>
            </div>
            <form onSubmit={handleStatusSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={styles.label}>สถานะ</label>
                <select value={statusForm.status} onChange={(e) => setStatusForm({...statusForm, status: e.target.value})} style={styles.input}>
                  <option value="PENDING">รอพิจารณา</option>
                  <option value="APPROVED">อนุมัติ</option>
                  <option value="REJECTED">ไม่อนุมัติ</option>
                </select>
              </div>
              <div>
                <label style={styles.label}>หมายเหตุ</label>
                <textarea value={statusForm.note} onChange={(e) => setStatusForm({...statusForm, note: e.target.value})} rows="3" style={{...styles.input, resize: 'vertical'}} placeholder="ระบุเหตุผลในการอนุมัติ/ไม่อนุมัติ (ถ้ามี)" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" onClick={() => setShowStatusModal(false)} style={styles.cancelBtn}>ยกเลิก</button>
                <button type="submit" style={styles.primaryBtn}>บันทึกสถานะ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '2rem', background: 'linear-gradient(180deg, #edf5ff 0%, #f7fafc 100%)', minHeight: 'calc(100vh - 72px)', fontFamily: 'sans-serif' },
  header: { marginBottom: '1.5rem', padding: '1.4rem 1.6rem', backgroundColor: '#ffffff', borderRadius: '18px', boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)', border: '1px solid #dfeaff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: '#1d4ed8', fontWeight: '700', fontSize: '0.72rem', textTransform: 'uppercase', marginBottom: '0.4rem' },
  title: { margin: 0, color: '#0f172a', fontSize: '1.9rem' },
  filterCard: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '16px', marginBottom: '1.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.02)', border: '1px solid #dfeaff' },
  input: { width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid #dbe3f0', backgroundColor: '#f8fbff', color: '#0f172a', boxSizing: 'border-box' },
  primaryBtn: { padding: '0.8rem 1.2rem', background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 8px 18px rgba(37, 99, 235, 0.18)' },
  cancelBtn: { padding: '0.8rem 1.2rem', background: '#e2e8f0', color: '#4a5568', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' },
  tableWrapper: { backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 10px 28px rgba(15, 23, 42, 0.05)', overflowX: 'auto', border: '1px solid #dfeaff' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  theadRow: { backgroundColor: '#edf2f7', borderBottom: '2px solid #e2e8f0' },
  th: { padding: '1rem', fontSize: '0.9rem', fontWeight: 'bold', color: '#4a5568' },
  tbodyRow: { borderBottom: '1px solid #edf2f7' },
  td: { padding: '1rem', fontSize: '0.95rem', verticalAlign: 'middle' },
  editBtn: { padding: '0.4rem 0.8rem', backgroundColor: '#ebf4ff', color: '#2b6cb0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  deleteBtn: { padding: '0.4rem 0.8rem', backgroundColor: '#fff5f5', color: '#c53030', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  restoreBtn: { padding: '0.4rem 0.8rem', backgroundColor: '#f0fff4', color: '#276749', border: '1px solid #c6f6d5', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  viewBtn: { padding: '0.4rem 0.8rem', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  paginationContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '1rem' },


  paginationBtnGroup: { display: 'flex', gap: '0.4rem' },
  pageBtn: { padding: '0.5rem 0.9rem', border: '1px solid #cbd5e0', borderRadius: '6px', backgroundColor: '#ffffff', fontSize: '0.9rem', cursor: 'pointer' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: '#ffffff', borderRadius: '20px', padding: '2rem', width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#718096' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  label: { display: 'block', marginBottom: '0.4rem', fontWeight: 'bold', color: '#4a5568', fontSize: '0.9rem' },
  detailGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', backgroundColor: '#ffffff', borderRadius: '12px' },
  detailItem: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  detailLabel: { fontSize: '0.85rem', color: '#718096', fontWeight: 'bold', textTransform: 'uppercase' }
};

export default AdminApplications;

