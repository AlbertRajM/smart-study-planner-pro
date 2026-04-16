import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DOMPurify from 'dompurify';
import { noteService } from '../services/noteService';
import { formatApiError } from '../services/api';
import { useToast } from '../components/ToastProvider';
import RichTextEditor from '../components/RichTextEditor';
import { Plus, Pencil, Trash, MagnifyingGlass, X, NotePencil, ArrowsOut } from '@phosphor-icons/react';
import { format } from 'date-fns';

// ─── Safe HTML strip using DOMPurify ───
const stripHtml = (html) => {
  if (!html) return '';
  const clean = DOMPurify.sanitize(html, { ALLOWED_TAGS: [] });
  return clean;
};

const sanitizeHtml = (html) => {
  if (!html) return '';
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['h1', 'h2', 'h3', 'p', 'br', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'span'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'style']
  });
};

// ─── Sub-components ───

const NoteSearchBar = ({ search, onSearchChange }) => (
  <div className="relative animate-fadeInUp stagger-1">
    <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" size={20} />
    <input
      type="text"
      value={search}
      onChange={(e) => onSearchChange(e.target.value)}
      data-testid="search-notes-input"
      className="w-full pl-10 pr-10 py-2.5 bg-[#0F0F11] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] placeholder-[#71717A]"
      placeholder="Search notes..."
    />
    {search && (
      <button onClick={() => onSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white">
        <X size={16} />
      </button>
    )}
  </div>
);

const NoteCard = ({ note, index, onView, onEdit, onDelete }) => {
  const previewText = useMemo(() => {
    const text = stripHtml(note.content);
    return text.length > 120 ? text.substring(0, 120) + '...' : text;
  }, [note.content]);

  return (
    <div
      data-testid={`note-item-${note._id}`}
      className={`bg-[#0F0F11] border border-white/10 rounded-sm p-5 hover:border-[#007AFF]/40 transition-all duration-300 group cursor-pointer animate-fadeInUp stagger-${(index % 6) + 1}`}
      onClick={() => onView(note)}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-base font-semibold text-white flex-1 line-clamp-2 pr-2">
          {note.title}
        </h3>
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(note); }}
            data-testid={`edit-note-${note._id}`}
            className="p-1.5 text-[#007AFF] hover:bg-[#007AFF]/10 rounded-sm transition-colors"
          >
            <Pencil size={14} weight="duotone" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(note._id); }}
            data-testid={`delete-note-${note._id}`}
            className="p-1.5 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-sm transition-colors"
          >
            <Trash size={14} weight="duotone" />
          </button>
        </div>
      </div>
      <p className="text-[#A1A1AA] text-sm mb-4 line-clamp-4">
        {previewText || 'No content'}
      </p>
      <div className="border-t border-white/5 pt-3 flex items-center justify-between">
        <p className="text-[#71717A] text-xs">
          {format(new Date(note.updatedAt), 'MMM dd, yyyy')}
        </p>
        <ArrowsOut size={14} className="text-[#71717A] opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </div>
  );
};

const ViewNoteModal = ({ note, onClose, onEdit, onDelete }) => {
  const sanitizedContent = useMemo(
    () => sanitizeHtml(note.content) || '<p>No content</p>',
    [note.content]
  );

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn"
      data-testid="view-note-modal"
      onClick={onClose}
    >
      <div className="bg-[#0F0F11] border border-[#27272A] rounded-sm w-full max-w-3xl max-h-[85vh] flex flex-col animate-scaleIn" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-[#27272A]">
          <h2 className="text-2xl font-bold text-white truncate flex-1 pr-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            {note.title}
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => onEdit(note)} data-testid="view-edit-note-button" className="flex items-center gap-1.5 px-3 py-2 text-[#007AFF] hover:bg-[#007AFF]/10 rounded-sm transition-colors text-sm font-medium">
              <Pencil size={16} weight="duotone" /> Edit
            </button>
            <button onClick={() => onDelete(note._id)} data-testid="view-delete-note-button" className="flex items-center gap-1.5 px-3 py-2 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-sm transition-colors text-sm font-medium">
              <Trash size={16} weight="duotone" /> Delete
            </button>
            <button onClick={onClose} className="p-2 text-[#71717A] hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          <div
            className="note-content text-[#A1A1AA] text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />
        </div>
        <div className="px-6 py-3 border-t border-[#27272A]">
          <p className="text-[#71717A] text-xs">
            Last updated: {format(new Date(note.updatedAt), 'MMMM dd, yyyy hh:mm a')}
          </p>
        </div>
      </div>
    </div>
  );
};

const NoteFormModal = ({ editingNote, formData, setFormData, onSubmit, onClose }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn" data-testid="note-modal" onClick={onClose}>
    <div className="bg-[#0F0F11] border border-[#27272A] rounded-sm w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-scaleIn" onClick={e => e.stopPropagation()}>
      <div className="p-6">
        <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          {editingNote ? 'Edit Note' : 'Add New Note'}
        </h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              data-testid="note-title-input"
              className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
              placeholder="Note title..."
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Content</label>
            <RichTextEditor
              value={formData.content}
              onChange={(val) => setFormData({ ...formData, content: val })}
              placeholder="Write your notes here..."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" data-testid="note-submit-button" className="flex-1 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200">
              {editingNote ? 'Update Note' : 'Create Note'}
            </button>
            <button type="button" onClick={onClose} data-testid="note-cancel-button" className="flex-1 py-3 bg-[#1A1A1D] text-white font-semibold rounded-sm hover:bg-[#27272A] transition-colors duration-200">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
);

// ─── Main Component ───
const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [viewingNote, setViewingNote] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const toast = useToast();

  const fetchNotes = useCallback(async () => {
    try {
      const data = await noteService.getNotes();
      setNotes(data);
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const filteredNotes = useMemo(() => {
    if (!search) return notes;
    const q = search.toLowerCase();
    return notes.filter(n =>
      n.title.toLowerCase().includes(q) || stripHtml(n.content).toLowerCase().includes(q)
    );
  }, [notes, search]);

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

  const handleDelete = useCallback(async (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await noteService.deleteNote(id);
        toast.success('Note deleted successfully');
        setViewingNote(null);
        fetchNotes();
      } catch (err) {
        toast.error(formatApiError(err));
      }
    }
  }, [toast, fetchNotes]);

  const handleEdit = useCallback((note) => {
    setEditingNote(note);
    setFormData({ title: note.title, content: note.content });
    setViewingNote(null);
    setShowModal(true);
  }, []);

  const resetForm = () => {
    setFormData({ title: '', content: '' });
    setEditingNote(null);
  };

  const closeFormModal = () => {
    setShowModal(false);
    resetForm();
  };

  return (
    <div className="space-y-6" data-testid="notes-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeInUp">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Notes
          </h1>
          <p className="text-base text-[#A1A1AA]">Rich text notes with formatting support</p>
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

      <NoteSearchBar search={search} onSearchChange={setSearch} />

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
            <NoteCard key={note._id} note={note} index={i} onView={setViewingNote} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {viewingNote && (
        <ViewNoteModal
          note={viewingNote}
          onClose={() => setViewingNote(null)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {showModal && (
        <NoteFormModal
          editingNote={editingNote}
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleSubmit}
          onClose={closeFormModal}
        />
      )}
    </div>
  );
};

export default Notes;
