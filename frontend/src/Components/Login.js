import React, { useState } from 'react';
import '../Styles/Login.css';
import user_icon from '../Assets/person.png';
import email_icon from '../Assets/email.png';
import password_icon from '../Assets/password.png';

const LoginSignUp = () => {
  const initialFormState = {
    name: '',
    email: '',
    password: '',
  };

  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState(initialFormState);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  const resetForm = () => {
    setFormData(initialFormState);
    clearMessages();
    setIsLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    clearMessages();
  };

  const validateEmail = (email) => {
    return email && email.includes('@') && email.includes('.');
  };

  const getApiBaseUrl = () => {
    const rawUrl = process.env.REACT_APP_BASE_URL || '';
    return rawUrl.trim().replace(/;+$/, '');
  };

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      setError('Please enter your email and password.');
      return;
    }
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setIsLoading(true);
      clearMessages();
      const baseUrl = getApiBaseUrl();
      if (!baseUrl) throw new Error('API base URL is not configured.');

      const response = await fetch(`${baseUrl}/api/user/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.patient || data.user || {}));
      setSuccess('Login successful!');
      resetForm();
    } catch (error) {
      setError(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all signup fields.');
      return;
    }
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      setIsLoading(true);
      clearMessages();
      const baseUrl = getApiBaseUrl();
      if (!baseUrl) throw new Error('API base URL is not configured.');

      const response = await fetch(`${baseUrl}/api/user/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: 'patient',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Signup failed.');
      }

      setSuccess('Signup successful! Please login now.');
      resetForm();
      setMode('login');
    } catch (error) {
      setError(error.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const InputField = ({ type, name, placeholder, value }) => (
    <label className="field">
      <span>{placeholder}</span>
      <div className="input-wrapper">
        <img
          src={type === 'password' ? password_icon : name === 'name' ? user_icon : email_icon}
          alt="icon"
        />
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={handleInputChange}
          autoComplete="off"
        />
      </div>
    </label>
  );

  return (
    <div className="login-page">
      <div className="card">
        <div className="card-header">
          <button
            className={mode === 'login' ? 'tab active' : 'tab'}
            onClick={() => {
              setMode('login');
              resetForm();
            }}
          >
            Login
          </button>
          <button
            className={mode === 'signup' ? 'tab active' : 'tab'}
            onClick={() => {
              setMode('signup');
              resetForm();
            }}
          >
            Sign Up
          </button>
        </div>

        <div className="card-body">
          <div className="title">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </div>

          {error && <div className="alert error">{error}</div>}
          {success && <div className="alert success">{success}</div>}

          <div className="form-row">
            {mode === 'signup' && (
              <InputField
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
              />
            )}
            <InputField
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
            />
            <InputField
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
            />
          </div>

          <div className="actions">
            <button
              className="submit"
              onClick={mode === 'login' ? handleLogin : handleSignUp}
              disabled={isLoading}
            >
              {isLoading ? (mode === 'login' ? 'Logging in...' : 'Signing up...') : mode === 'login' ? 'Login' : 'Sign Up'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSignUp;
