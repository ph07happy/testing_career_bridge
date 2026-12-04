import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { isFirebaseConfigured } from '../../firebase/config';
import Modal from '../Modal/Modal';
import FormField from '../FormField/FormField';
import { useToast } from '../Toast/Toast';
import { Trash2, AlertTriangle } from 'lucide-react';
import './DeleteAccountSection.css';

export const DeleteAccountSection = ({
  roleLabel = 'Account',
  spaceSummary = 'All of your profile data, uploaded files, and storage folder will be permanently removed to free up space.'
}) => {
  const { deleteAccount } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  const handleOpen = () => {
    setConfirmText('');
    setPassword('');
    setError('');
    setIsModalOpen(true);
  };

  const handleClose = () => {
    if (deleting) return;
    setIsModalOpen(false);
    setError('');
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    setError('');

    if (confirmText.trim() !== 'DELETE') {
      setError('Please type DELETE in uppercase to confirm.');
      return;
    }

    if (isFirebaseConfigured && !password) {
      setError('Please enter your current password to verify your identity.');
      return;
    }

    try {
      setDeleting(true);
      await deleteAccount(password);
      toast.success('Account deleted and storage space freed successfully.');
      setIsModalOpen(false);
      navigate('/');
    } catch (err) {
      console.error('Account deletion error:', err);
      const code = err?.code || '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setError('Incorrect password. Please check your password and try again.');
      } else {
        setError(err?.message || 'Failed to delete account. Please try again.');
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="card danger-zone-card">
        <h3 className="danger-zone-title">
          <Trash2 size={18} />
          <span>Delete {roleLabel} Account</span>
        </h3>
        <p className="danger-zone-desc">{spaceSummary}</p>
        <button
          type="button"
          onClick={handleOpen}
          className="btn btn-danger btn-sm"
        >
          <Trash2 size={15} />
          <span>Delete My Account</span>
        </button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleClose}
        title={`Delete ${roleLabel} Account`}
        maxWidth="480px"
      >
        <form onSubmit={handleConfirmDelete} className="delete-account-modal-form">
          <div className="delete-account-warning-banner">
            <AlertTriangle size={28} />
            <div>
              <strong>Permanent Action — Cannot Be Undone</strong>
              <p>{spaceSummary}</p>
            </div>
          </div>

          {error && (
            <div className="delete-account-error" role="alert">
              {error}
            </div>
          )}

          {isFirebaseConfigured && (
            <FormField
              label="Current Password"
              name="deleteAccountPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password to confirm"
              required
              autoComplete="current-password"
            />
          )}

          <FormField
            label='Type "DELETE" to confirm'
            name="deleteAccountConfirmText"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            required
          />

          <div className="modal-submit-actions">
            <button
              type="button"
              onClick={handleClose}
              className="btn btn-ghost"
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-danger"
              disabled={deleting || confirmText.trim() !== 'DELETE'}
            >
              <Trash2 size={16} />
              <span>{deleting ? 'Deleting & Freeing Space...' : 'Permanently Delete Account'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default DeleteAccountSection;
