import { useEffect, useState } from 'react';
import { ImageOff, Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { api } from '../../lib/api';
import { AdminPage } from '../../components/ui/AdminPage';
import { SectionCard } from '../../components/ui/SectionCard';
import { Pagination } from '../../components/ui/Pagination';
import { Pill } from '../../components/ui/Pill';
import type { PillTone } from '../../components/ui/Pill';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { inputClass, labelClass, btnGhost, Field } from '../../components/ui/AdminInput';
import { cn } from '../../lib/utils';

type Product = {
  id: number;
  nom: string;
  description: string;
  categorie: string;
  prix_gnf: number;
  image_url?: string;
  video_url?: string;
  disponible: boolean;
};

const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} GNF`;

const categorieTone: Record<string, PillTone> = {
  plats: 'amber',
  boulangerie: 'orange',
  boissons: 'sky',
};

const categorieLabel: Record<string, string> = {
  plats: 'Plats',
  boulangerie: 'Boulangerie',
  boissons: 'Boissons',
};

// Style unique des boutons d'action (icône seule) du tableau
const iconBtnClass =
  'rounded-lg p-2 text-slate-400 transition-colors duration-150 hover:bg-white/10 hover:text-[#e0b83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40';
const iconBtnDangerClass =
  'rounded-lg p-2 text-slate-400 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40';

// Pagination client du tableau
const PAGE_SIZE = 8;

function Thumb({ src, alt, size = 48 }: { src?: string; alt: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size };
  if (!src || broken) {
    return (
      <div
        style={style}
        className="flex items-center justify-center rounded-xl bg-white/[0.03] border border-white/[0.06] text-slate-500 flex-shrink-0"
      >
        <ImageOff size={size * 0.4} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      style={style}
      onError={() => setBroken(true)}
      className="rounded-xl object-cover border border-white/[0.08] flex-shrink-0"
    />
  );
}

export default function MenuProduitsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({
    nom: '',
    description: '',
    categorie: 'plats',
    prix_gnf: '',
    image: null as File | null,
    image_url: '',
    video_url: '',
    disponible: true,
  });

  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (form.image) {
      const objectUrl = URL.createObjectURL(form.image);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreviewUrl(form.image_url || editing?.image_url);
  }, [form.image, form.image_url, editing]);

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = products.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const load = async () => {
    const response = await api.get('/api/v1/admin/restauration/menu');
    setProducts(response.data.data || []);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const open = (product?: Product) => {
    setEditing(product || null);
    setForm({
      nom: product?.nom || '',
      description: product?.description || '',
      categorie: product?.categorie || 'plats',
      prix_gnf: product ? String(product.prix_gnf) : '',
      image: null,
      image_url: product?.image_url || '',
      video_url: product?.video_url || '',
      disponible: product?.disponible ?? true,
    });
    setModalOpen(true);
  };

  const close = () => {
    setEditing(null);
    setModalOpen(false);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const data = new FormData();
    data.append('nom', form.nom);
    data.append('description', form.description);
    data.append('categorie', form.categorie);
    data.append('prix_gnf', form.prix_gnf);
    data.append('disponible', String(form.disponible));
    if (form.image) data.append('image', form.image);
    if (form.image_url) data.append('image_url', form.image_url);
    if (form.video_url) data.append('video_url', form.video_url);

    if (editing) {
      await api.put(`/api/v1/admin/restauration/menu/${editing.id}`, data);
    } else {
      await api.post('/api/v1/admin/restauration/menu', data);
    }
    setEditing(null);
    setModalOpen(false);
    await load();
  };

  const confirmRemove = async () => {
    if (!itemToDelete) return;
    await api.delete(`/api/v1/admin/restauration/menu/${itemToDelete}`);
    setItemToDelete(null);
    await load();
  };

  return (
    <AdminPage loading={loading} className="space-y-8">
      {/* En-tête de page */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cda434]/80">Restauration</p>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-100 flex items-center gap-3">
            <span className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#cda434]/20 to-transparent border border-[#cda434]/20 flex items-center justify-center text-[#cda434]">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            Menu &amp; Produits (SEBA)
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Gérez la carte et les produits disponibles à la commande.
          </p>
        </div>
        <button
          onClick={() => open()}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#cda434] to-[#e0b83d] hover:opacity-90 text-slate-900 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-[#cda434]/10"
        >
          <Plus className="h-4 w-4" />
          Nouveau produit
        </button>
      </div>

      <SectionCard icon={UtensilsCrossed} title="Produits SEBA" count={products.length}>
        <div className="overflow-x-auto scroll-thin">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-white/[0.03] text-slate-500">
              <tr>
                <th className="px-6 py-3.5 text-left text-[11px] uppercase tracking-wider font-medium">Image</th>
                <th className="px-6 py-3.5 text-left text-[11px] uppercase tracking-wider font-medium">Nom</th>
                <th className="px-6 py-3.5 text-left text-[11px] uppercase tracking-wider font-medium">Catégorie</th>
                <th className="px-6 py-3.5 text-left text-[11px] uppercase tracking-wider font-medium">Prix</th>
                <th className="px-6 py-3.5 text-left text-[11px] uppercase tracking-wider font-medium">Disponibilité</th>
                <th className="px-6 py-3.5 text-right text-[11px] uppercase tracking-wider font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedProducts.map((product) => (
                <tr key={product.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors duration-150">
                  <td className="px-6 py-4">
                    <Thumb src={product.image_url} alt={product.nom} />
                  </td>
                  <td className="px-6 py-4 text-slate-200 font-medium">{product.nom}</td>
                  <td className="px-6 py-4">
                    <Pill
                      tone={categorieTone[product.categorie] || 'slate'}
                      label={categorieLabel[product.categorie] || product.categorie}
                    />
                  </td>
                  <td className="px-6 py-4 text-slate-300 tabular-nums">{money(product.prix_gnf)}</td>
                  <td className="px-6 py-4">
                    <Pill
                      tone={product.disponible ? 'emerald' : 'slate'}
                      label={product.disponible ? 'Disponible' : 'Rupture'}
                    />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      title="Modifier"
                      onClick={() => open(product)}
                      className={cn(iconBtnClass, 'mr-1')}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      title="Supprimer"
                      onClick={() => setItemToDelete(product.id)}
                      className={iconBtnDangerClass}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-16">
                    <EmptyState
                      icon={UtensilsCrossed}
                      title="Aucun produit pour le moment"
                      hint="Cliquez sur « Nouveau produit » pour commencer."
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
      </SectionCard>

      <Modal
        open={modalOpen}
        onClose={close}
        title={editing ? 'Modifier le produit' : 'Nouveau produit'}
        icon={UtensilsCrossed}
        size="md"
        footer={
          <>
            <button type="button" onClick={close} className={btnGhost}>
              Annuler
            </button>
            <button
              type="submit"
              form="produit-form"
              className="bg-gradient-to-r from-[#cda434] to-[#e0b83d] hover:opacity-90 text-slate-900 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all"
            >
              Enregistrer
            </button>
          </>
        }
      >
        <form id="produit-form" onSubmit={save} className="space-y-6">
          <Field label="Nom" required>
            <input
              required
              placeholder="Ex : Chawarma poulet"
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Description">
            <textarea
              placeholder="Description du produit"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className={`${inputClass} resize-y`}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Catégorie">
              <select
                value={form.categorie}
                onChange={(e) => setForm({ ...form, categorie: e.target.value })}
                className={cn(inputClass, 'cursor-pointer')}
              >
                <option value="boulangerie">Boulangerie</option>
                <option value="plats">Plats</option>
                <option value="boissons">Boissons</option>
              </select>
            </Field>
            <Field label="Prix (GNF)" required>
              <input
                required
                type="number"
                min="0"
                placeholder="30000"
                value={form.prix_gnf}
                onChange={(e) => setForm({ ...form, prix_gnf: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="space-y-3">
            <p className={labelClass}>Image (fichier local ou URL)</p>
            <div className="flex items-start gap-4">
              <Thumb src={previewUrl} alt={form.nom || 'Aperçu'} size={64} />
              <div className="flex-1 space-y-3">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-400 file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#cda434] file:text-slate-900 hover:file:bg-[#e0b83d] file:cursor-pointer"
                />
                <input
                  type="url"
                  placeholder="Ou coller une URL d'image (ex : Unsplash)"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className={labelClass}>
              Vidéo de cuisine au survol (optionnel)
            </p>
            <input
              type="url"
              placeholder="URL vidéo MP4 (ex : Pexels)"
              value={form.video_url}
              onChange={(e) => setForm({ ...form, video_url: e.target.value })}
              className={inputClass}
            />
          </div>

          <label className="flex gap-3 items-center pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={form.disponible}
              onChange={(e) => setForm({ ...form, disponible: e.target.checked })}
              className="h-4 w-4 accent-[#cda434] cursor-pointer"
            />
            <span className="text-sm text-slate-300">Disponible à la commande</span>
          </label>
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={itemToDelete !== null}
        title="Supprimer le produit"
        message="Êtes-vous sûr de vouloir supprimer ce plat ? Cette action est irréversible."
        confirmText="Supprimer"
        isDangerous
        onConfirm={confirmRemove}
        onCancel={() => setItemToDelete(null)}
      />
    </AdminPage>
  );
}
