import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  RefreshCw,
  ChevronDown,
  Inbox,
  Mail,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { AdminPage } from '../../components/ui/AdminPage';
import { Modal } from '../../components/ui/Modal';
import { Callout } from '../../components/ui/Callout';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { inputClass, btnGhost } from '../../components/ui/AdminInput';

interface Lead {
  id: number;
  nom_complet: string;
  email: string;
  telephone: string;
  filiale?: number | null;
  filiale_nom?: string | null;
  type_demande: string;
  objet: string;
  message: string;
  reference: string;
  statut: string;
  created_at: string;
}

const ITEMS_PER_PAGE = 10;

const statutOptions = [
  { value: '', label: 'Tous les statuts' },
  { value: 'nouveau', label: 'Nouveau' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'traite', label: 'Traité' },
  { value: 'archive', label: 'Archivé' },
];

export default function Leads() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statutFilter, setStatutFilter] = useState('');
  const [filialeFilter, setFilialeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [showDetails, setShowDetails] = useState<Lead | null>(null);

  const { data: leads = [], isLoading: loading, error, refetch: fetchLeads } = useQuery({
    queryKey: ['adminLeads'],
    queryFn: async (): Promise<Lead[]> => {
      const response = await api.get('/api/v1/admin/demandes?limit=100');
      if (response.data.success) {
        const data = response.data.data;
        return Array.isArray(data) ? data : (data.items || []);
      }
      return [];
    },

  });

  // Extract unique filiale names from data
  const filiales = Array.from(
    new Set(
      leads
        .map((l) => l.filiale_nom)
        .filter((nom): nom is string => Boolean(nom))
    )
  ).sort((a, b) => a.localeCompare(b, 'fr'));

  // Filter leads
  const filteredLeads = leads.filter((lead) => {
    const query = search.toLowerCase();
    const matchSearch =
      !search ||
      (lead.nom_complet || '').toLowerCase().includes(query) ||
      (lead.email || '').toLowerCase().includes(query) ||
      (lead.reference && lead.reference.toLowerCase().includes(query));
    const matchStatut = !statutFilter || lead.statut === statutFilter;
    const matchFiliale = !filialeFilter || lead.filiale_nom === filialeFilter;
    return matchSearch && matchStatut && matchFiliale;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / ITEMS_PER_PAGE));
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statutFilter, filialeFilter]);

  const updateStatus = async (id: number, newStatus: string) => {
    setUpdatingId(id);
    try {
      await api.put(`/api/v1/admin/demandes/${id}/status`, { status: newStatus });
      queryClient.invalidateQueries({ queryKey: ['adminLeads'] });
    } catch (err) {
      console.error('Erreur mise à jour:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const statutBadge = (statut: string) => {
    const map: Record<string, string> = {
      nouveau: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      en_cours: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      traite: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      archive: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    };
    return map[statut] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  };

  const statutDot = (statut: string) => {
    const map: Record<string, string> = {
      nouveau: 'bg-blue-400',
      en_cours: 'bg-amber-400',
      traite: 'bg-emerald-400',
      archive: 'bg-slate-400',
    };
    return map[statut] || 'bg-slate-400';
  };

  const statutLabel = (statut: string) => {
    const map: Record<string, string> = {
      nouveau: 'Nouveau',
      en_cours: 'En cours',
      traite: 'Traité',
      archive: 'Archivé',
    };
    return map[statut] || statut;
  };


  return (
    <AdminPage loading={loading} className="space-y-8">
      {loading ? (
        <SkeletonTable rows={6} />
      ) : (
        <>
          {error && (
            <Callout tone="danger" title="Erreur de chargement des demandes">
              Vérifiez votre connexion puis réessayez d'actualiser la page.
            </Callout>
          )}

          {/* En-tête de page */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#cda434]/80">
                Relation clients
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-slate-100">Demandes reçues</h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredLeads.length} demande{filteredLeads.length > 1 ? 's' : ''} trouvée
                {filteredLeads.length > 1 ? 's' : ''}
              </p>
            </div>
            <button
              onClick={() => fetchLeads()}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition-all duration-300 hover:border-[#cda434]/30 hover:bg-[#cda434]/10 hover:text-[#e0b83d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
            >
              <RefreshCw className="h-4 w-4" />
              Rafraîchir
            </button>
          </div>

          {/* Filtres */}
          <div className="rounded-2xl border border-white/[0.06] bg-slate-900/60 p-4 backdrop-blur sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Rechercher par nom, e-mail ou référence…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`${inputClass} pl-11`}
                />
              </div>
              <div className="relative">
                <select
                  value={statutFilter}
                  onChange={(e) => setStatutFilter(e.target.value)}
                  className={`${inputClass} cursor-pointer appearance-none pr-10 lg:w-48`}
                >
                  {statutOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
              <div className="relative">
                <select
                  value={filialeFilter}
                  onChange={(e) => setFilialeFilter(e.target.value)}
                  className={`${inputClass} cursor-pointer appearance-none pr-10 lg:w-52`}
                >
                  <option value="">Toutes les filiales</option>
                  {filiales.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>

          {/* Tableau */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-slate-900/60 backdrop-blur">
            <div className="overflow-x-auto scroll-thin">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">Référence</th>
                    <th className="px-6 py-3.5 font-medium">Filiale</th>
                    <th className="px-6 py-3.5 font-medium">Client</th>
                    <th className="px-6 py-3.5 font-medium">Type</th>
                    <th className="px-6 py-3.5 font-medium">Statut</th>
                    <th className="px-6 py-3.5 font-medium">Date</th>
                    <th className="px-6 py-3.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="border-b border-white/[0.04] transition-colors duration-300 last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-[#e0b83d]">
                        {lead.reference || `#${lead.id}`}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-400">{lead.filiale_nom || '—'}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-200">{lead.nom_complet}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{lead.email}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 capitalize text-slate-400">
                        {lead.type_demande}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        {updatingId === lead.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin text-slate-400" />
                        ) : (
                          <span
                            className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-150 hover:brightness-125 ${statutBadge(
                              lead.statut
                            )}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${statutDot(lead.statut)}`} />
                            <select
                              value={lead.statut}
                              onChange={(e) => updateStatus(lead.id, e.target.value)}
                              className="cursor-pointer appearance-none bg-transparent pr-1 text-xs font-medium focus:outline-none"
                              title="Changer le statut"
                            >
                              <option value="nouveau">Nouveau</option>
                              <option value="en_cours">En cours</option>
                              <option value="traite">Traité</option>
                              <option value="archive">Archivé</option>
                            </select>
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                        {formatDate(lead.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <button
                          onClick={() => setShowDetails(lead)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#e0b83d] transition-all duration-300 hover:border-[#cda434]/30 hover:bg-[#cda434]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cda434]/40"
                        >
                          Détails
                        </button>
                      </td>
                    </tr>
                  ))}
                  {paginatedLeads.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-16">
                        <EmptyState
                          icon={Inbox}
                          title="Aucune demande trouvée"
                          hint="Essayez de modifier vos critères de recherche ou réinitialisez les filtres."
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
            )}
          </div>

          {/* Modale de détails */}
          {showDetails && (
            <Modal
              open
              onClose={() => setShowDetails(null)}
              title="Détails de la demande"
              size="lg"
              footer={
                <>
                  <a
                    href={`mailto:${showDetails.email}`}
                    className={`${btnGhost} inline-flex items-center gap-2`}
                  >
                    <Mail className="h-4 w-4" />
                    Email
                  </a>
                  {showDetails.telephone && (
                    <>
                      <a
                        href={`tel:${showDetails.telephone}`}
                        className={`${btnGhost} inline-flex items-center gap-2`}
                      >
                        <Phone className="h-4 w-4" />
                        Appeler
                      </a>
                      <a
                        href={`https://wa.me/${showDetails.telephone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className={`${btnGhost} inline-flex items-center gap-2`}
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </a>
                    </>
                  )}
                  <button
                    onClick={() => setShowDetails(null)}
                    className={btnGhost}
                  >
                    Fermer
                  </button>
                </>
              }
            >
              <div className="space-y-6">
                <p className="font-mono text-lg font-semibold text-[#e0b83d]">
                  {showDetails.reference || `#${showDetails.id}`}
                </p>

                <div className="grid grid-cols-1 gap-x-4 gap-y-4 text-sm sm:grid-cols-2">
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Statut
                    </span>
                    <p className="mt-1">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statutBadge(
                          showDetails.statut
                        )}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statutDot(showDetails.statut)}`} />
                        {statutLabel(showDetails.statut)}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Date de réception
                    </span>
                    <p className="mt-1 text-slate-200">{formatDate(showDetails.created_at)}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Nom complet
                    </span>
                    <p className="mt-1 text-slate-200">{showDetails.nom_complet}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      E-mail
                    </span>
                    <p className="mt-1 break-all text-slate-200">{showDetails.email}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Téléphone
                    </span>
                    <p className="mt-1 text-slate-200">{showDetails.telephone || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Filiale
                    </span>
                    <p className="mt-1 text-slate-200">{showDetails.filiale_nom || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Type
                    </span>
                    <p className="mt-1 capitalize text-slate-200">{showDetails.type_demande}</p>
                  </div>
                </div>

                {showDetails.objet && (
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Objet
                    </span>
                    <p className="mt-1.5 text-sm text-slate-200">{showDetails.objet}</p>
                  </div>
                )}
                {showDetails.message && (
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Message
                    </span>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                      {showDetails.message}
                    </p>
                  </div>
                )}
              </div>
            </Modal>
          )}
        </>
      )}
    </AdminPage>
  );
}
