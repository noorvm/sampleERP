import React, { useEffect, useState } from 'react';
import {
  NotebookPen,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import './Notepad.css';

export default function Notepad() {
  const {
    personalNotes,
    addPersonalNote,
    updatePersonalNote,
    deletePersonalNote,
  } = useErp();

  const notesList = Array.isArray(personalNotes) ? personalNotes : [];

  // Add Note modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newHeading, setNewHeading] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Expanded Detail / Edit modal state
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [isEditingDetail, setIsEditingDetail] = useState(false);
  const [editHeading, setEditHeading] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const activeNote = notesList.find((n) => n.id === activeNoteId) || null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (isAddModalOpen) {
        setIsAddModalOpen(false);
      } else if (activeNoteId) {
        setActiveNoteId(null);
        setIsEditingDetail(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isAddModalOpen, activeNoteId]);

  const openAddModal = () => {
    setNewHeading('');
    setNewNotes('');
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
  };

  const handleSaveNewNote = (e) => {
    e.preventDefault();
    if (!newHeading.trim() || !newNotes.trim()) return;
    addPersonalNote({ heading: newHeading, notes: newNotes });
    setNewHeading('');
    setNewNotes('');
    setIsAddModalOpen(false);
  };

  const openDetailModal = (note) => {
    setActiveNoteId(note.id);
    setEditHeading(note.heading);
    setEditNotes(note.notes);
    setIsEditingDetail(false);
  };

  const closeDetailModal = () => {
    setActiveNoteId(null);
    setIsEditingDetail(false);
  };

  const handleStartEdit = () => {
    if (!activeNote) return;
    setEditHeading(activeNote.heading);
    setEditNotes(activeNote.notes);
    setIsEditingDetail(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!activeNote || !editHeading.trim() || !editNotes.trim()) return;
    updatePersonalNote(activeNote.id, {
      heading: editHeading,
      notes: editNotes,
    });
    setIsEditingDetail(false);
  };

  const handleDeleteNote = (id) => {
    deletePersonalNote(id);
    if (activeNoteId === id) {
      closeDetailModal();
    }
  };

  return (
    <div className="np-shell">
      {/* Compact Header */}
      <div className="np-header">
        <div className="np-header-left">
          <NotebookPen size={16} className="np-header-icon" />
          <h1 className="np-title">Notepad</h1>
          <span className="np-count-pill">
            {notesList.length} {notesList.length === 1 ? 'Note' : 'Notes'}
          </span>
        </div>
      </div>

      {/* Scrollable Grid of Compact Note Cards */}
      <div className="np-grid">
        {notesList.length === 0 ? (
          <div className="np-empty">
            <div className="np-empty-icon">
              <NotebookPen size={20} />
            </div>
            <p className="np-empty-text">
              No notes yet. Click the + button below to add your first note.
            </p>
          </div>
        ) : (
          notesList.map((note) => (
            <div key={note.id} className="np-card">
              <button
                type="button"
                onClick={() => openDetailModal(note)}
                className="np-card-main"
              >
                <h2 className="np-card-heading">{note.heading}</h2>

                {note.updatedAt && (
                  <div className="np-card-updated">
                    Updated {note.updatedAt}
                  </div>
                )}
              </button>

              <div className="np-card-footer">
                <span className="np-card-hint">Click to view details</span>
                <button
                  type="button"
                  onClick={() => handleDeleteNote(note.id)}
                  title="Delete note"
                  aria-label={`Delete ${note.heading}`}
                  className="np-card-del-btn"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating + Action Button */}
      <button
        type="button"
        onClick={openAddModal}
        aria-label="Add new note"
        title="Add new note"
        className="np-fab"
      >
        <Plus size={24} />
      </button>

      {/* Add Note Pop-Up Modal */}
      {isAddModalOpen && (
        <div className="np-backdrop" onClick={closeAddModal}>
          <form
            onSubmit={handleSaveNewNote}
            onClick={(e) => e.stopPropagation()}
            className="np-modal np-modal-sm"
          >
            <div className="np-modal-head">
              <h2 className="np-modal-title">Add New Note</h2>
              <button
                type="button"
                onClick={closeAddModal}
                aria-label="Close add note modal"
                className="np-icon-close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="np-modal-body">
              <div className="np-field">
                <label htmlFor="new-note-heading" className="np-label">
                  Heading <span className="np-required">*</span>
                </label>
                <input
                  id="new-note-heading"
                  type="text"
                  required
                  autoFocus
                  value={newHeading}
                  onChange={(e) => setNewHeading(e.target.value)}
                  placeholder="Enter note heading..."
                  className="np-input"
                />
              </div>

              <div className="np-field">
                <label htmlFor="new-note-body" className="np-label">
                  Notes <span className="np-required">*</span>
                </label>
                <textarea
                  id="new-note-body"
                  rows={6}
                  required
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Write detailed notes here..."
                  className="np-textarea"
                />
              </div>
            </div>

            <div className="np-modal-foot">
              <button
                type="button"
                onClick={closeAddModal}
                className="np-btn np-btn-cancel"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newHeading.trim() || !newNotes.trim()}
                className="np-btn np-btn-save"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Expanded Note Detail Pop-Up Modal */}
      {activeNote && (
        <div className="np-backdrop" onClick={closeDetailModal}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="np-modal np-modal-lg"
          >
            {/* Header */}
            <div className="np-detail-head">
              <div className="np-detail-head-text">
                <h2 className="np-detail-title">{activeNote.heading}</h2>
                <div className="np-detail-time">Updated {activeNote.updatedAt}</div>
              </div>

              <div className="np-detail-actions">
                {!isEditingDetail && (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="np-btn-chip np-btn-chip-edit"
                  >
                    <Pencil size={13} />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteNote(activeNote.id)}
                  className="np-btn-chip np-btn-chip-del"
                >
                  <Trash2 size={13} />
                  <span>Delete</span>
                </button>
                <button
                  type="button"
                  onClick={closeDetailModal}
                  aria-label="Close note detail"
                  className="np-icon-close"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Expanded Content Body */}
            {isEditingDetail ? (
              <form onSubmit={handleSaveEdit} className="np-detail-form">
                <div className="np-detail-scroll">
                  <div className="np-field">
                    <label htmlFor="edit-note-heading" className="np-label">
                      Heading <span className="np-required">*</span>
                    </label>
                    <input
                      id="edit-note-heading"
                      type="text"
                      required
                      value={editHeading}
                      onChange={(e) => setEditHeading(e.target.value)}
                      placeholder="Enter note heading..."
                      className="np-input"
                    />
                  </div>

                  <div className="np-field">
                    <label htmlFor="edit-note-body" className="np-label">
                      Notes <span className="np-required">*</span>
                    </label>
                    <textarea
                      id="edit-note-body"
                      rows={8}
                      required
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Write detailed notes here..."
                      className="np-textarea"
                    />
                  </div>
                </div>

                <div className="np-modal-foot">
                  <button
                    type="button"
                    onClick={() => setIsEditingDetail(false)}
                    className="np-btn np-btn-cancel"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!editHeading.trim() || !editNotes.trim()}
                    className="np-btn np-btn-save"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="np-detail-scroll">
                <p className="np-detail-text">{activeNote.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
