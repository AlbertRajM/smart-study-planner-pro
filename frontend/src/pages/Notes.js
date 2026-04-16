import React, { useState, useEffect } from 'react';
import { noteService } from '../services/noteService';
import { formatApiError } from '../services/api';
import { useToast } from '../components/ToastProvider';
import { Plus, Pencil, Trash, MagnifyingGlass, X, NotePencil } from '@phosphor-icons/react';
import { format } from 'date-fns';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const toast = useToast();

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchNotes = async () => {
    try {
      const data = await noteService.getNotes();
      setNotes(data);
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const filteredNotes = notes.filter(n => {
    if (!search) return true;
    const q = search.toLowerCase();
    return n.title.toLowerCase().includes(q) || (n.content && n.content.toLowerCase().includes(q));
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await noteService.updateNote(editingNote._id, formData);
        toast.success('Note updated successfully');
      } else {
        await noteService.createNote(formData);
        toast.success('Note created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchNotes();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await noteService.deleteNote(id);
        toast.success('Note deleted successfully');
        fetchNotes();
      } catch (err) {
        toast.error(formatApiError(err));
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeInUp">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Notes
          </h1>
          <p className="text-base text-[#A1A1AA]">Keep track of important information</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          data-testid="add-note-button"
          className="flex items-center gap-2 px-5 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200 shrink-0"
        >
          <Plus size={20} weight="bold" />
          Add Note
        </button>
      </div>

      {/* Search */}
      <div className="relative animate-fadeInUp stagger-1">
        <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="search-notes-input"
          className="w-full pl-10 pr-10 py-2.5 bg-[#0F0F11] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] placeholder-[#71717A]"
          placeholder="Search notes..."
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white">
            <X size={16} />
          </button>
        )}
      </div>

      <div className="text-sm text-[#71717A]">
        {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-[#A1A1AA] mt-4">Loading notes...</p>
          </div>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-16 text-center animate-fadeInUp">
          <NotePencil size={48} weight="duotone" className="text-[#71717A] mx-auto mb-3" />
          <p className="text-[#71717A]">
            {search ? 'No notes match your search' : 'No notes yet. Create your first note!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="notes-grid">
          {filteredNotes.map((note, i) => (
            <div
              key={note._id}
              data-testid={`note-item-${note._id}`}
              className={`bg-[#0F0F11] border border-white/10 rounded-sm p-5 hover:border-[#007AFF]/40 transition-all duration-300 group animate-fadeInUp stagger-${(i % 6) + 1}`}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-base font-semibold text-white flex-1 line-clamp-2 pr-2">
                  {note.title}
                </h3>
                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
                  <button
                    onClick={() => handleEdit(note)}
                    data-testid={`edit-note-${note._id}`}
                    className="p-1.5 text-[#007AFF] hover:bg-[#007AFF]/10 rounded-sm transition-colors"
                  >
                    <Pencil size={14} weight="duotone" />
                  </button>
                  <button
                    onClick={() => handleDelete(note._id)}
                    data-testid={`delete-note-${note._id}`}
                    className="p-1.5 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-sm transition-colors"
                  >
                    <Trash size={14} weight="duotone" />
                  </button>
                </div>
              </div>
              <p className="text-[#A1A1AA] text-sm mb-4 line-clamp-4 whitespace-pre-wrap">
                {note.content || 'No content'}
              </p>
              <div className="border-t border-white/5 pt-3">
                <p className="text-[#71717A] text-xs">
                  {format(new Date(note.updatedAt), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Note Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn" data-testid="note-modal" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="bg-[#0F0F11] border border-[#27272A] rounded-sm w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scaleIn" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                {editingNote ? 'Edit Note' : 'Add New Note'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    data-testid="note-title-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
                    placeholder="Note title..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Content</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                    data-testid="note-content-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] min-h-[250px] resize-y transition-colors"
                    placeholder="Write your notes here..."
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" data-testid="note-submit-button" className="flex-1 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200">
                    {editingNote ? 'Update Note' : 'Create Note'}
                  </button>
                  <button type="button" onClick={() => { setShowModal(false); resetForm(); }} data-testid="note-cancel-button" className="flex-1 py-3 bg-[#1A1A1D] text-white font-semibold rounded-sm hover:bg-[#27272A] transition-colors duration-200">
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
