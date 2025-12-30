import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import './AuthPage.css'; // Import file CSS
import 'boxicons/css/boxicons.min.css';

export default function AuthPage() {
  const [isActive, setIsActive] = useState(false);
  const [location, setLocation] = useLocation();

  // State cho form đăng ký
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');

  // State cho form đăng nhập
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Logic xử lý đăng ký
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Đăng ký thất bại.');
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      setIsActive(false);
    } catch (err) {
      setRegError(err.message);
    }
  };

  // Logic xử lý đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Sai thông tin đăng nhập.');
      localStorage.setItem('token', data.token);
      setLocation('/');
    } catch (err) {
      setLoginError(err.message);
    }
  };

  // --- THÊM CLASSNAME Ở ĐÂY ---
  return (
    <div className="auth-body">
      <div className={`container ${isActive ? 'active' : ''}`}>
        {/* Form Đăng nhập */}
        <div className="form-box login">
          <form onSubmit={handleLogin}>
            <h1>Đăng nhập</h1>
            <div className="input-box">
              <input type="text" placeholder="Tên đăng nhập" value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} required />
              <i className='bx bxs-user'></i>
            </div>
            <div className="input-box">
              <input type="password" placeholder="Mật khẩu" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
              <i className='bx bxs-lock-alt'></i>
            </div>
            {loginError && <p style={{ color: 'red', fontSize: '14px' }}>{loginError}</p>}
            <button type="submit" className="btn">Đăng nhập</button>
          </form>
        </div>

        {/* Form Đăng ký */}
        <div className="form-box register">
          <form onSubmit={handleRegister}>
            <h1>Đăng ký</h1>
            <div className="input-box">
              <input type="text" placeholder="Tên đăng nhập" value={regUsername} onChange={(e) => setRegUsername(e.target.value)} required />
              <i className='bx bxs-user'></i>
            </div>
            <div className="input-box">
              <input type="email" placeholder="Email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required />
              <i className='bx bxs-envelope'></i>
            </div>
            <div className="input-box">
              <input type="password" placeholder="Mật khẩu" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required />
              <i className='bx bxs-lock-alt'></i>
            </div>
            {regError && <p style={{ color: 'red', fontSize: '14px' }}>{regError}</p>}
            <button type="submit" className="btn">Đăng ký</button>
          </form>
        </div>

        {/* Lớp phủ chuyển đổi */}
        <div className="toggle-box">
          <div className="toggle-panel toggle-left">
            <h1>Chào mừng!</h1>
            <p>Chưa có tài khoản?</p>
            <button className="btn register-btn" onClick={() => setIsActive(true)}>Đăng ký</button>
          </div>
          <div className="toggle-panel toggle-right">
            <h1>Chào mừng trở lại!</h1>
            <p>Đã có tài khoản?</p>
            <button className="btn login-btn" onClick={() => setIsActive(false)}>Đăng nhập</button>
          </div>
        </div>
      </div>
    </div>
  );
}