import React, { useState, useEffect } from 'react';
import { noteService } from '../services/noteService';
import { formatApiError } from '../services/api';
import { Plus, Pencil, Trash } from '@phosphor-icons/react';
import { format } from 'date-fns';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '' });

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const data = await noteService.getNotes();
      setNotes(data);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await noteService.updateNote(editingNote._id, formData);
      } else {
        await noteService.createNote(formData);
      }
      setShowModal(false);
      resetForm();
      fetchNotes();
    } catch (err) {
      setError(formatApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await noteService.deleteNote(id);
        fetchNotes();
      } catch (err) {
        setError(formatApiError(err));
      }
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setFormData({ title: note.title, content: note.content });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ title: '', content: '' });
    setEditingNote(null);
  };

  return (
    <div className="space-y-6" data-testid="notes-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Notes
          </h1>
          <p className="text-[#A1A1AA]">Keep track of important information</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          data-testid="add-note-button"
          className="flex items-center gap-2 px-4 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors"
        >
          <Plus size={20} weight="bold" />
          Add Note
        </button>
      </div>

      {error && (
        <div className="p-4 bg-[#FF3B30]/10 border border-[#FF3B30] rounded-sm" data-testid="error-message">
          <p className="text-[#FF3B30] text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-[#A1A1AA] mt-4">Loading notes...</p>
          </div>
        </div>
      ) : notes.length === 0 ? (
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-12 text-center">
          <p className="text-[#71717A]">No notes yet. Create your first note!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="notes-grid">
          {notes.map(note => (
            <div
              key={note._id}
              data-testid={`note-item-${note._id}`}
              className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 hover:border-[#007AFF] transition-colors group"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-white flex-1 line-clamp-2">
                  {note.title}
                </h3>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(note)}
                    data-testid={`edit-note-${note._id}`}
                    className="p-2 text-[#007AFF] hover:bg-[#007AFF]/20 rounded-sm transition-colors"
                  >
                    <Pencil size={16} weight="duotone" />
                  </button>
                  <button
                    onClick={() => handleDelete(note._id)}
                    data-testid={`delete-note-${note._id}`}
                    className="p-2 text-[#FF3B30] hover:bg-[#FF3B30]/20 rounded-sm transition-colors"
                  >
                    <Trash size={16} weight="duotone" />
                  </button>
                </div>
              </div>
              <p className="text-[#A1A1AA] text-sm mb-4 line-clamp-4">
                {note.content || 'No content'}
              </p>
              <p className="text-[#71717A] text-xs">
                Updated {format(new Date(note.updatedAt), 'MMM dd, yyyy')}
              </p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4" data-testid="note-modal">
          <div className="bg-[#0F0F11] border border-[#27272A] rounded-sm w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                {editingNote ? 'Edit Note' : 'Add New Note'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    data-testid="note-title-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Content</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                    data-testid="note-content-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] min-h-[200px]"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    data-testid="note-submit-button"
                    className="flex-1 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors"
                  >
                    {editingNote ? 'Update Note' : 'Create Note'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); resetForm(); }}
                    data-testid="note-cancel-button"
                    className="flex-1 py-3 bg-[#1A1A1D] text-white font-semibold rounded-sm hover:bg-[#27272A] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;