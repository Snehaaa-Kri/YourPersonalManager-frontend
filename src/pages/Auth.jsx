import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Phone, Lock, User, Sparkles, AlertCircle, Eye, EyeOff, Key } from 'lucide-react'
import useStore from '../store/useStore'
import { useNavigate } from 'react-router-dom'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [loginMethod, setLoginMethod] = useState('email') // 'email' or 'phone'
  const [showPassword, setShowPassword] = useState(false)
  
  // Form fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  
  const [validationError, setValidationError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const storeLogin = useStore((s) => s.login)
  const storeRegister = useStore((s) => s.register)
  const storeGoogleLogin = useStore((s) => s.googleLogin)
  const isLoading = useStore((s) => s.isLoading)
  const syncError = useStore((s) => s.syncError)
  const isAuthenticated = useStore((s) => s.isAuthenticated)
  const setSyncError = useStore((s) => s.setSyncError)

  const navigate = useNavigate()
  const googleBtnRef = useRef(null)

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, navigate])

  // Clear errors when toggling states
  useEffect(() => {
    setValidationError('')
    setSyncError(null)
  }, [isLogin, loginMethod, setSyncError])

  // Initialize Google Sign-In
  useEffect(() => {
    const initGoogle = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '123456-fake.apps.googleusercontent.com',
          callback: handleGoogleResponse,
        })
        if (googleBtnRef.current) {
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            theme: 'dark',
            size: 'large',
            type: 'standard',
            shape: 'rectangular',
            text: 'signin_with',
            logo_alignment: 'left',
            width: '320',
          })
        }
      } else {
        // Retry loading after a short delay if script not loaded yet
        setTimeout(initGoogle, 500)
      }
    }
    initGoogle()
  }, [isLogin])

  const handleGoogleResponse = async (response) => {
    try {
      setValidationError('')
      await storeGoogleLogin(response.credential)
      setSuccessMsg('Successfully logged in with Google!')
      setTimeout(() => navigate('/dashboard'), 800)
    } catch (err) {
      console.error(err)
    }
  }

  const validateForm = () => {
    if (!isLogin && !name.trim()) {
      setValidationError('Please enter your name')
      return false
    }
    
    if (loginMethod === 'email') {
      if (!email.trim()) {
        setValidationError('Please enter your email')
        return false
      }
      const emailRegex = /^\S+@\S+\.\S+$/
      if (!emailRegex.test(email)) {
        setValidationError('Please enter a valid email address')
        return false
      }
    } else {
      if (!phone.trim()) {
        setValidationError('Please enter your phone number')
        return false
      }
      const phoneRegex = /^[+]?[0-9]{8,15}$/
      if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
        setValidationError('Please enter a valid phone number')
        return false
      }
    }

    if (!password) {
      setValidationError('Please enter your password')
      return false
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters')
      return false
    }

    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setValidationError('')
    setSuccessMsg('')

    if (!validateForm()) return

    try {
      if (isLogin) {
        const identifier = loginMethod === 'email' ? email : phone
        await storeLogin(identifier, password)
        setSuccessMsg('Successfully logged in!')
      } else {
        const payloadEmail = loginMethod === 'email' ? email : ''
        const payloadPhone = loginMethod === 'phone' ? phone : ''
        await storeRegister(name, payloadEmail, payloadPhone, password)
        setSuccessMsg('Account registered successfully!')
      }
      setTimeout(() => navigate('/dashboard'), 800)
    } catch (err) {
      // Handled by Zustand syncError
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: 'radial-gradient(circle at 50% 50%, #151515 0%, #080808 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative Glow Dots */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '30%',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'rgba(52, 211, 153, 0.05)',
          filter: 'blur(80px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '20%',
          right: '30%',
          width: 350,
          height: 350,
          borderRadius: '50%',
          background: 'rgba(167, 139, 250, 0.04)',
          filter: 'blur(100px)',
          pointerEvents: 'none',
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{
          width: '100%',
          maxWidth: 420,
          background: 'rgba(20, 20, 20, 0.75)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.04)',
          borderRadius: 16,
          padding: '40px 32px',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 10,
        }}
      >
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(52, 211, 153, 0.1)',
              border: '1px solid rgba(52, 211, 153, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={18} style={{ color: '#34d399' }} />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#e8e8e6', letterSpacing: '-0.02em' }}>
            Personal OS
          </span>
        </div>
        <p style={{ fontSize: 13, color: '#6b6b6b', marginBottom: 28, textAlign: 'center' }}>
          Your daily productivity dashboard, cloud-synced.
        </p>

        {/* Login/Signup Tabs */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            background: '#0d0d0d',
            borderRadius: 8,
            padding: 3,
            border: '1px solid #1e1e1e',
            marginBottom: 24,
          }}
        >
          <button
            onClick={() => setIsLogin(true)}
            style={{
              flex: 1,
              background: isLogin ? '#1e1e1e' : 'none',
              border: 'none',
              borderRadius: 6,
              color: isLogin ? '#e8e8e6' : '#6b6b6b',
              fontSize: 13,
              fontWeight: 600,
              padding: '8px 0',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            Log In
          </button>
          <button
            onClick={() => setIsLogin(false)}
            style={{
              flex: 1,
              background: !isLogin ? '#1e1e1e' : 'none',
              border: 'none',
              borderRadius: 6,
              color: !isLogin ? '#e8e8e6' : '#6b6b6b',
              fontSize: 13,
              fontWeight: 600,
              padding: '8px 0',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            Register
          </button>
        </div>

        {/* Email vs Phone Toggle */}
        <div style={{ display: 'flex', gap: 16, width: '100%', marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => setLoginMethod('email')}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${loginMethod === 'email' ? '#34d399' : 'transparent'}`,
              color: loginMethod === 'email' ? '#34d399' : '#404040',
              fontSize: 12,
              fontWeight: 600,
              paddingBottom: 6,
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Mail size={12} />
            Email
          </button>
          <button
            type="button"
            onClick={() => setLoginMethod('phone')}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${loginMethod === 'phone' ? '#34d399' : 'transparent'}`,
              color: loginMethod === 'phone' ? '#34d399' : '#404040',
              fontSize: 12,
              fontWeight: 600,
              paddingBottom: 6,
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Phone size={12} />
            Phone
          </button>
        </div>

        {/* Error / Success Toast inside card */}
        <AnimatePresence mode="wait">
          {(validationError || syncError) && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -5 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -5 }}
              style={{
                width: '100%',
                background: 'rgba(248, 113, 113, 0.06)',
                border: '1px solid rgba(248, 113, 113, 0.2)',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                overflow: 'hidden',
              }}
            >
              <AlertCircle size={15} style={{ color: '#f87171', flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 12, color: '#f87171', lineHeight: 1.4 }}>
                {validationError || syncError}
              </span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                width: '100%',
                background: 'rgba(52, 211, 153, 0.06)',
                border: '1px solid rgba(52, 211, 153, 0.2)',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                overflow: 'hidden',
              }}
            >
              <Sparkles size={15} style={{ color: '#34d399', flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: '#34d399' }}>
                {successMsg}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Form */}
        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Name Field (Sign Up Only) */}
          <AnimatePresence>
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: -14 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: -14 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ position: 'relative' }}>
                  <User
                    size={15}
                    style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#404040' }}
                  />
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 36px',
                      background: '#0d0d0d',
                      border: '1px solid #1e1e1e',
                      borderRadius: 8,
                      color: '#e8e8e6',
                      fontSize: 13,
                      fontFamily: 'inherit',
                      outline: 'none',
                      transition: 'all 0.15s',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#34d399')}
                    onBlur={(e) => (e.target.style.borderColor = '#1e1e1e')}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email / Phone Field */}
          <div style={{ position: 'relative' }}>
            {loginMethod === 'email' ? (
              <>
                <Mail
                  size={15}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#404040' }}
                />
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 36px',
                    background: '#0d0d0d',
                    border: '1px solid #1e1e1e',
                    borderRadius: 8,
                    color: '#e8e8e6',
                    fontSize: 13,
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'all 0.15s',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#34d399')}
                  onBlur={(e) => (e.target.style.borderColor = '#1e1e1e')}
                />
              </>
            ) : (
              <>
                <Phone
                  size={15}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#404040' }}
                />
                <input
                  type="tel"
                  placeholder="+91 XXXXX XXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 36px',
                    background: '#0d0d0d',
                    border: '1px solid #1e1e1e',
                    borderRadius: 8,
                    color: '#e8e8e6',
                    fontSize: 13,
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'all 0.15s',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#34d399')}
                  onBlur={(e) => (e.target.style.borderColor = '#1e1e1e')}
                />
              </>
            )}
          </div>

          {/* Password Field */}
          <div style={{ position: 'relative' }}>
            <Lock
              size={15}
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#404040' }}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 36px 10px 36px',
                background: '#0d0d0d',
                border: '1px solid #1e1e1e',
                borderRadius: 8,
                color: '#e8e8e6',
                fontSize: 13,
                fontFamily: 'inherit',
                outline: 'none',
                transition: 'all 0.15s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#34d399')}
              onBlur={(e) => (e.target.style.borderColor = '#1e1e1e')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#404040',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: 0,
              }}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              background: '#34d399',
              border: 'none',
              borderRadius: 8,
              color: '#0c0c0c',
              fontSize: 14,
              fontWeight: 600,
              padding: '11px 0',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transition: 'background-color 0.2s',
              marginTop: 6,
            }}
            onMouseOver={(e) => !isLoading && (e.target.style.backgroundColor = '#10b981')}
            onMouseOut={(e) => !isLoading && (e.target.style.backgroundColor = '#34d399')}
          >
            {isLoading ? (
              <div
                style={{
                  width: 16,
                  height: 16,
                  border: '2px solid rgba(12,12,12,0.2)',
                  borderTopColor: '#0c0c0c',
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite',
                }}
              />
            ) : (
              <>
                <Key size={14} />
                {isLogin ? 'Log In' : 'Create Account'}
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            margin: '24px 0',
            gap: 10,
          }}
        >
          <div style={{ flex: 1, height: 1, background: '#1e1e1e' }} />
          <span style={{ fontSize: 11, color: '#3a3a3a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Or continue with
          </span>
          <div style={{ flex: 1, height: 1, background: '#1e1e1e' }} />
        </div>

        {/* Google OAuth Login Button Container */}
        <div
          id="google-signin-btn"
          ref={googleBtnRef}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            minHeight: 40,
          }}
        />
      </motion.div>

      {/* Embedded Spin Animation CSS */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
