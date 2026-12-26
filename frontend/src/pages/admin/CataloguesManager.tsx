import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Upload,
  RefreshCw,
  Download,
  FileText,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { AdminPage } from '../../components/ui/AdminPage';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { Pill } from '../../components/ui/Pill';
import { inputClass, btnGhost, Field } from '../../components/ui/AdminInput';
import { cn } from '../../lib/utils';
import { getImageUrl } from '../../lib/utils';

interface Catalogue {
  id: number;
  titre: string;
  filiale: number | null;
  filiale_nom?: string | null;
  type_document: string;
  format: string;
  taille_ko: number | null;
  file_path: string;
  created_at: string;
}

interface FilialeOption {
  id: number;
  nom: string;
}

const documentTypes = [
  { value: 'catalogue', label: 'Catalogue' },
  { value: 'brochure', label: 'Brochure' },
  { value: 'plaquette', label: 'Plaquette' },
  { value: 'fiche_technique', label: 'Fiche technique' },
  { value: 'autre', label: 'Autre' },
];

const documentTypeLabels: Record<string, string> = {
  catalogue: 'Catalogue',
  brochure: 'Brochure',
  plaquette: 'Plaquette',
  fiche_technique: 'Fiche technique',
  autre: 'Autre',
};

// Style unique des boutons d'action (icône seule) des tableaux
const iconBtnClass =
  'rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-[#e0b83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40';
const iconBtnDangerClass =
  'rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40';

// Pagination client du tableau
const PAGE_SIZE = 10;

export default function CataloguesManager() {
  const [catalogues, setCatalogues] = useState<Catalogue[]>([]);
  const [filiales, setFiliales] = useState<FilialeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);

  // Form states
  const [formTitre, setFormTitre] = useState('');
  const [formFilialeId, setFormFilialeId] = useState<string>('');
  const [formType, setFormType] = useState('catalogue');
  const [formFile, setFormFile] = useState<File | null>(null);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(async () => {
    try {
      const [catRes, filialesRes] = await Promise.all([
        api.get('/api/v1/admin/catalogues'),
        api.get('/api/v1/admin/filiales'),
      ]);

      if (catRes.data.success) {
        const cData = catRes.data.data;
        setCatalogues(Array.isArray(cData) ? cData : cData.items || []);
      }

      if (filialesRes.data.success) {
        const fData = filialesRes.data.data;
        const list = Array.isArray(fData) ? fData : fData.items || [];
        setFiliales(list);
      }
    } catch (err) {
      console.error('Erreur fetch catalogues:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredCatalogues = catalogues.filter((cat) => {
    const query = search.toLowerCase();
    const filialeLabel = cat.filiale_nom || cat.filiale || '';
    return (
      !search ||
      (cat.titre || '').toLowerCase().includes(query) ||
      String(filialeLabel).toLowerCase().includes(query) ||
      (cat.type_document || '').toLowerCase().includes(query)
    );
  });

  // Réinitialise la page à chaque changement de recherche
  useEffect(() => {
    setPage(1);
  }, [search]);

  const totalPages = Math.max(1, Math.ceil(filteredCatalogues.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedCatalogues = filteredCatalogues.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFormFile(file);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormTitre('');
    setFormFilialeId(filiales[0]?.id ? String(filiales[0].id) : '');
    setFormType('catalogue');
    setFormFile(null);
    setModalOpen(true);
  };

  const openEditModal = (cat: Catalogue) => {
    setEditingId(cat.id);
    setFormTitre(cat.titre);
    setFormFilialeId(cat.filiale ? String(cat.filiale) : '');
    setFormType(cat.type_document);
    setFormFile(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Empêche la fermeture accidentelle (Escape / croix) pendant un upload en cours
  const requestCloseModal = () => {
    if (uploading) return;
    closeModal();
  };

  const handleSubmit = async () => {
    if (!formTitre) return;
    if (!editingId && !formFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('titre', formTitre);
      if (formFilialeId) formData.append('filiale', formFilialeId);
      formData.append('type_document', formType);
      if (formFile) formData.append('file', formFile);

      if (editingId) {
        await api.put(`/api/v1/admin/catalogues/${editingId}`, formData);
      } else {
        await api.post('/api/v1/admin/catalogues', formData);
      }

      closeModal();
      fetchData();
    } catch (err: any) {
      console.error('Erreur enregistrement catalogue:', err);
      toast.error(err?.response?.data?.message || "Erreur lors de l'enregistrement du document.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id: number) => {
    setItemToDelete(id);
  };

  const confirmDelete = async () => {
    if (itemToDelete === null) return;
    try {
      await api.delete(`/api/v1/admin/catalogues/${itemToDelete}`);
      setItemToDelete(null);
      fetchData();
    } catch (err: any) {
      console.error('Erreur suppression:', err);
      toast.error(err?.response?.data?.message || 'Erreur lors de la suppression.');
    }
  };

  const formatFileSize = (sizeKo: number | null | undefined) => {
    if (sizeKo === null || sizeKo === undefined) return '—';
    if (sizeKo < 1024) return `${sizeKo} Ko`;
    return `${(sizeKo / 1024).toFixed(1)} Mo`;
  };

  return (
    <AdminPage loading={loading}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cda434]/80">Documents</p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-100 flex items-center gap-3">
              <span className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#cda434]/20 to-transparent border border-[#cda434]/20 flex items-center justify-center text-[#cda434]">
                <FileText className="h-5 w-5" />
              </span>
              Catalogues
            </h2>
            <p className="mt-1 text-sm text-slate-500">Gérez les documents et catalogues du groupe.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#cda434] to-[#e0b83d] text-slate-900 font-semibold rounded-xl px-5 py-2.5 text-sm shadow-[0_8px_24px_-8px_rgba(205,164,52,0.5)] transition-all duration-300 hover:brightness-105 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Ajouter un catalogue
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher par titre, filiale, type…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(inputClass, 'pl-10')}
          />
        </div>

        {/* Table */}
        <div className="bg-slate-900/60 border border-white/[0.06] rounded-2xl overflow-hidden backdrop-blur">
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.03] text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Titre</th>
                  <th className="px-6 py-3.5">Filiale</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Format</th>
                  <th className="px-6 py-3.5">Taille</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedCatalogues.map((cat) => (
                  <tr key={cat.id} className="hover:bg-white/[0.02] border-b border-white/[0.04] transition-colors duration-150">
                    <td className="px-6 py-4 text-slate-100 font-medium">{cat.titre}</td>
                    <td className="px-6 py-4 text-slate-400">{cat.filiale_nom || cat.filiale || '—'}</td>
                    <td className="px-6 py-4">
                      <Pill tone="gold" dot={false} label={documentTypeLabels[cat.type_document] || cat.type_document} />
                    </td>
                    <td className="px-6 py-4 text-slate-400 uppercase text-xs">{cat.format || '—'}</td>
                    <td className="px-6 py-4 text-slate-400">{formatFileSize(cat.taille_ko)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {cat.file_path && (
                          <a
                            href={getImageUrl(cat.file_path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Télécharger le document"
                            className={cn(iconBtnClass, 'inline-flex items-center gap-1.5 text-xs font-medium')}
                          >
                            <Download className="h-4 w-4" />
                            <span className="hidden md:inline">Télécharger</span>
                          </a>
                        )}
                        <button
                          onClick={() => openEditModal(cat)}
                          className={iconBtnClass}
                          title="Modifier"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id)}
                          className={iconBtnDangerClass}
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredCatalogues.length === 0 && (
                  <tr className="border-b border-white/[0.04]">
                    <td colSpan={6} className="px-6 py-16">
                      <EmptyState
                        icon={FileText}
                        title="Aucun catalogue trouvé"
                        hint="Modifiez votre recherche ou ajoutez un nouveau document."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
          )}
        </div>

        {/* Modal Ajout/Modification */}
        <Modal
          open={modalOpen}
          onClose={requestCloseModal}
          title={editingId ? 'Modifier le catalogue' : 'Ajouter un catalogue'}
          icon={FileText}
          size="md"
          footer={
            <>
              <button type="button" onClick={requestCloseModal} className={btnGhost}>
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!formTitre || (!editingId && !formFile) || uploading}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#cda434] to-[#e0b83d] text-slate-900 font-semibold rounded-xl px-5 py-2.5 text-sm transition-all duration-300 hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100"
              >
                {uploading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploading ? 'Envoi…' : 'Enregistrer'}
              </button>
            </>
          }
        >
          <div className="space-y-5">
            <Field label="Titre" required>
              <input
                type="text"
                value={formTitre}
                onChange={(e) => setFormTitre(e.target.value)}
                className={inputClass}
                required
              />
            </Field>

            <Field label="Filiale">
              <select
                value={formFilialeId}
                onChange={(e) => setFormFilialeId(e.target.value)}
                className={cn(inputClass, 'cursor-pointer')}
              >
                <option value="">— Aucune filiale —</option>
                {filiales.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nom}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Type de document">
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
                className={cn(inputClass, 'cursor-pointer')}
              >
                {documentTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label={`Fichier (PDF, DOC, DOCX) ${editingId ? '(facultatif pour modification)' : ''}`}
              required={!editingId}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-400 file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#cda434] file:text-slate-900 hover:file:bg-[#e0b83d] transition-colors cursor-pointer"
              />
              {formFile && (
                <p className="mt-2 text-xs text-slate-400">Fichier sélectionné : {formFile.name}</p>
              )}
            </Field>
          </div>
        </Modal>

        {/* Confirmation de suppression */}
        <ConfirmDialog
          isOpen={itemToDelete !== null}
          title="Supprimer le document"
          message="Êtes-vous sûr de vouloir supprimer ce document ? Cette action est irréversible."
          confirmText="Supprimer"
          isDangerous
          onConfirm={confirmDelete}
          onCancel={() => setItemToDelete(null)}
        />
      </div>
    </AdminPage>
  );
}
