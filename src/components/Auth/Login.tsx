import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import './Login.css';

interface LoginProps {
    onSignIn: (email: string, password: string) => Promise<void>;
    onSignUp: (email: string, password: string, username: string, hashId: string) => Promise<void>;
    loading: boolean;
}

const Login: React.FC<LoginProps> = ({ onSignIn, onSignUp, loading }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [hashId, setHashId] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email || !password || (isSignUp && (!username || !hashId))) {
            setError('Please fill in all fields');
            return;
        }

        if (isSignUp && username.length < 3) {
            setError('Username must be at least 3 characters');
            return;
        }

        if (isSignUp && hashId.length !== 4) {
            setError('Hash ID must be exactly 4 digits');
            return;
        }

        if (isSignUp && !/^\d{4}$/.test(hashId)) {
            setError('Hash ID must contain only numbers');
            return;
        }

        try {
            if (isSignUp) {
                await onSignUp(email, password, username, hashId);
            } else {
                await onSignIn(email, password);
            }
        } catch (error: any) {
            setError(error.message || 'Authentication failed');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <MessageCircle size={48} className="login-icon" />
                    <h1>SimChat</h1>
                    <p>Seamless Communication</p>
                </div>

                <div className="login-content">
                    <h2>{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
                    <p>{isSignUp ? 'Join SimChat today' : 'Sign in to continue'}</p>

                    <form onSubmit={handleSubmit} className="login-form">
                        {isSignUp && (
                            <>
                                <div className="form-group">
                                    <input
                                        type="text"
                                        placeholder="Username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="form-input"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <div className="hash-input-container">
                                        <span className="hash-symbol">#</span>
                                        <input
                                            type="text"
                                            placeholder="1234"
                                            value={hashId}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                                setHashId(value);
                                            }}
                                            className="form-input hash-input"
                                            maxLength={4}
                                            required
                                        />
                                    </div>
                                    <small className="input-hint">Choose your 4-digit ID (e.g., 1234)</small>
                                </div>
                            </>
                        )}

                        <div className="form-group">
                            <input
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="form-input"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="form-input"
                                required
                            />
                        </div>

                        {error && <div className="error-message">{error}</div>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="login-button"
                        >
                            {loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
                        </button>
                    </form>

                    <div className="auth-switch">
                        <p>
                            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                            <button
                                type="button"
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="switch-button"
                            >
                                {isSignUp ? 'Sign In' : 'Sign Up'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;