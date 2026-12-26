import React, { useState, useRef } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Upload,
  RefreshCw,
  Edit2,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Image as ImageIcon,
  ListChecks,
} from 'lucide-react';
import { api } from '../../lib/api';
import { AdminPage } from '../../components/ui/AdminPage';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { Pill } from '../../components/ui/Pill';
import { EmptyState } from '../../components/ui/EmptyState';
import { inputClass, labelClass, Field, btnGhost } from '../../components/ui/AdminInput';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Filiale {
  id: number;
  nom: string;
  slug: string;
  secteur: string;
  description: string;
  image_url: string;
  details_json?: { items?: string[] } | string[] | null;
  email: string;
  telephone: string;
  adresse: string;
  site_web: string;
  statut: string;
  created_at: string;
}

const emptyForm = {
  nom: '',
  slug: '',
  secteur: '',
  description: '',
  details: '',
  email: '',
  telephone: '',
  adresse: '',
  site_web: '',
  statut: 'actif',
};

type FormDataState = typeof emptyForm;

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function FilialesManager() {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormDataState>(emptyForm);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [deleteTargetName, setDeleteTargetName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const queryClient = useQueryClient();

  const { data: filiales = [], isLoading: loading } = useQuery<Filiale[]>({
    queryKey: ['filiales'],
    queryFn: async () => {
      const res = await api.get('/api/v1/admin/filiales');
      return res.data.success ? res.data.data : [];
    },
  });

  const closeModal = () => {
    setModalOpen(false);
    setImagePreview(null);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const saveMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (editId) {
        return api.put(`/api/v1/admin/filiales/${editId}`, formData);
      }
      return api.post('/api/v1/admin/filiales', formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['filiales'] });
      closeModal();
    },
    onError: (err: any) => {
      console.error('Erreur sauvegarde:', err);

      if (err?.response?.status === 404) {
        const message = 'Cette filiale n\'existe plus ou l\'ID est invalide. Rechargez la liste avant de refaire une modification.';
        toast.error(message);
        queryClient.invalidateQueries({ queryKey: ['filiales'] });
        return;
      }

      toast.error(err?.response?.data?.message || 'Erreur lors de la sauvegarde de la filiale.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => api.delete(`/api/v1/admin/filiales/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['filiales'] });
    },
    onError: (err: any) => {
      console.error('Erreur suppression:', err);
      toast.error(err?.response?.data?.message || 'Erreur lors de la suppression.');
    },
  });

  const filteredFiliales = filiales.filter((f) => {
    return (
      !search ||
      (f.nom || '').toLowerCase().includes(search.toLowerCase()) ||
      (f.slug || '').toLowerCase().includes(search.toLowerCase()) ||
      (f.secteur || '').toLowerCase().includes(search.toLowerCase())
    );
  });

  const updateForm = (key: keyof FormDataState, value: string) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      if (key === 'nom' && !editId) {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const openCreateModal = () => {
    setEditId(null);
    setForm(emptyForm);
    setImagePreview(null);
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (filiale: Filiale) => {
    setEditId(filiale.id);
    // Normalize details_json ({items:[...]} | string[] | null) → newline string
    let detailsStr = '';
    const dj = filiale.details_json;
    if (dj) {
      let arr: string[] = [];
      if (Array.isArray(dj)) arr = dj;
      else if (Array.isArray((dj as any).items)) arr = (dj as any).items;
      detailsStr = arr.join('\n');
    }
    setForm({
      nom: filiale.nom,
      slug: filiale.slug,
      secteur: filiale.secteur || '',
      description: filiale.description || '',
      details: detailsStr,
      email: filiale.email || '',
      telephone: filiale.telephone || '',
      adresse: filiale.adresse || '',
      site_web: filiale.site_web || '',
      statut: filiale.statut || 'actif',
    });
    setImagePreview(filiale.image_url || null);
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.nom) return;

    if (editId && !filiales.some((f) => f.id === editId)) {
      const message = 'Cette filiale n\'existe plus ou l\'ID est invalide. Rechargez la liste avant de sauvegarder.';
      toast.error(message);
      queryClient.invalidateQueries({ queryKey: ['filiales'] });
      closeModal();
      return;
    }

    const formData = new FormData();
    formData.append('nom', form.nom);
    formData.append('slug', form.slug);
    formData.append('secteur', form.secteur);
    formData.append('description', form.description);
    formData.append('details', form.details);
    formData.append('email', form.email);
    formData.append('telephone', form.telephone);
    formData.append('adresse', form.adresse);
    formData.append('site_web', form.site_web);
    formData.append('statut', form.statut);

    if (imageFile) {
      formData.append('image', imageFile);
    }

    saveMutation.mutate(formData);
  };

  const handleDelete = (id: number) => {
    const filiale = filiales.find(f => f.id === id);
    if (!filiale) return;
    setDeleteTargetId(id);
    setDeleteTargetName(filiale.nom);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (deleteTargetId !== null) {
      deleteMutation.mutate(deleteTargetId);
      setDeleteConfirmOpen(false);
    }
  };

  const statutBadge = (statut: string) => {
    const labels: Record<string, string> = {
      actif: 'Actif',
      active: 'Actif',
      inactif: 'Inactif',
      inactive: 'Inactif',
    };
    const actif = statut === 'actif' || statut === 'active';
    return <Pill tone={actif ? 'emerald' : 'slate'} label={labels[statut] || statut} />;
  };

  return (
    <AdminPage loading={loading}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cda434]/80">Structure du groupe</p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-100 flex items-center gap-3">
              <span className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#cda434]/20 to-transparent border border-[#cda434]/20 flex items-center justify-center text-[#cda434]">
                <Building2 className="h-5 w-5" />
              </span>
              Filiales
            </h2>
            <p className="mt-1 text-sm text-slate-500">Gérez les filiales du groupe MACOF.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#cda434] to-[#e0b83d] text-slate-900 font-semibold rounded-xl px-5 py-2.5 text-sm shadow-[0_8px_24px_-8px_rgba(205,164,52,0.5)] transition-all duration-300 hover:brightness-105 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Ajouter une filiale
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher par nom, slug ou secteur…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>

        {/* Table */}
        <div className="bg-slate-900/60 border border-white/[0.06] rounded-2xl overflow-hidden backdrop-blur">
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className="px-6 py-3.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">Nom</th>
                  <th className="px-6 py-3.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">Slug</th>
                  <th className="px-6 py-3.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">Secteur</th>
                  <th className="px-6 py-3.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">Statut</th>
                  <th className="px-6 py-3.5 text-[11px] font-medium uppercase tracking-wider text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiliales.map((f) => (
                  <tr key={f.id} className="hover:bg-white/[0.02] border-b border-white/[0.04] transition-colors">
                    <td className="px-6 py-4 text-slate-100 font-medium">{f.nom}</td>
                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">{f.slug}</td>
                    <td className="px-6 py-4 text-slate-400">{f.secteur || '—'}</td>
                    <td className="px-6 py-4">{statutBadge(f.statut)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(f)}
                          title="Modifier"
                          className="text-slate-400 hover:text-[#e0b83d] hover:bg-white/10 rounded-lg p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(f.id)}
                          title="Supprimer"
                          className="text-red-400/80 hover:text-red-400 hover:bg-red-500/10 rounded-lg p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredFiliales.length === 0 && (
                  <tr className="border-b border-white/[0.04]">
                    <td colSpan={5} className="px-6 py-16">
                      <EmptyState
                        icon={Building2}
                        title="Aucune filiale trouvée"
                        hint="Modifiez votre recherche ou ajoutez une nouvelle filiale."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create/Edit Modal */}
        {modalOpen && (
          <Modal
            open
            onClose={closeModal}
            title={editId ? 'Modifier la filiale' : 'Ajouter une filiale'}
            icon={Building2}
            size="lg"
            footer={
              <>
                <button onClick={closeModal} className={btnGhost}>
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={!form.nom || saveMutation.isPending}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#cda434] to-[#e0b83d] text-slate-900 font-semibold rounded-xl px-5 py-2.5 text-sm transition-all duration-300 hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100"
                >
                  {saveMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {saveMutation.isPending ? 'Sauvegarde…' : editId ? 'Modifier' : 'Enregistrer'}
                </button>
              </>
            }
          >
            <div className="space-y-6">
              {/* Section : Informations générales */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                    Informations générales
                  </h4>
                  <span className="h-px flex-1 bg-white/[0.06]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Nom" required>
                    <input
                      type="text"
                      value={form.nom}
                      onChange={(e) => updateForm('nom', e.target.value)}
                      className={inputClass}
                      required
                    />
                  </Field>
                  <Field label="Slug">
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => updateForm('slug', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                </div>

                <Field label="Secteur">
                  <input
                    type="text"
                    value={form.secteur}
                    onChange={(e) => updateForm('secteur', e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Description">
                  <textarea
                    value={form.description}
                    onChange={(e) => updateForm('description', e.target.value)}
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </Field>

                <div>
                  <label className={`${labelClass} flex items-center gap-1.5`}>
                    <ListChecks className="h-3.5 w-3.5 text-slate-500" />
                    Détails (un par ligne)
                  </label>
                  <textarea
                    value={form.details}
                    onChange={(e) => updateForm('details', e.target.value)}
                    rows={4}
                    placeholder="Détail 1&#10;Détail 2&#10;Détail 3"
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              {/* Section : Coordonnées */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                    Coordonnées
                  </h4>
                  <span className="h-px flex-1 bg-white/[0.06]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`${labelClass} flex items-center gap-1.5`}>
                      <Mail className="h-3.5 w-3.5 text-slate-500" />
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateForm('email', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={`${labelClass} flex items-center gap-1.5`}>
                      <Phone className="h-3.5 w-3.5 text-slate-500" />
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      value={form.telephone}
                      onChange={(e) => updateForm('telephone', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`${labelClass} flex items-center gap-1.5`}>
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      Adresse
                    </label>
                    <input
                      type="text"
                      value={form.adresse}
                      onChange={(e) => updateForm('adresse', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={`${labelClass} flex items-center gap-1.5`}>
                      <Globe className="h-3.5 w-3.5 text-slate-500" />
                      Site web
                    </label>
                    <input
                      type="url"
                      value={form.site_web}
                      onChange={(e) => updateForm('site_web', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <Field label="Statut">
                  <select
                    value={form.statut}
                    onChange={(e) => updateForm('statut', e.target.value)}
                    className={`${inputClass} sm:w-64`}
                  >
                    <option value="actif">Actif</option>
                    <option value="inactif">Inactif</option>
                  </select>
                </Field>
              </div>

              {/* Section : Image */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                    Image
                  </h4>
                  <span className="h-px flex-1 bg-white/[0.06]" />
                </div>
                <div>
                  <label className={`${labelClass} flex items-center gap-1.5`}>
                    <ImageIcon className="h-3.5 w-3.5 text-slate-500" />
                    Visuel de la filiale
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-400 file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#cda434] file:text-slate-900 hover:file:bg-[#e0b83d] transition-colors cursor-pointer"
                  />
                  {imagePreview && (
                    <div className="mt-3 rounded-xl overflow-hidden border border-white/10">
                      <img src={imagePreview} alt="Aperçu" className="w-full h-40 object-cover" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Modal>
        )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        title="Archiver la filiale ?"
        message={`Êtes-vous sûr de vouloir archiver "${deleteTargetName}" ? Elle ne sera plus visible mais pourra être restaurée en base si besoin.`}
        confirmText="Archiver"
        cancelText="Annuler"
        isDangerous={true}
        isLoading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </div>
    </AdminPage>
  );
}
