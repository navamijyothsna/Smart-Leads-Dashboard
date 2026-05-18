import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { LogOut, Plus, Download, Moon, Sun } from 'lucide-react';
import LeadTable from '../components/LeadTable';
import LeadFilter from '../components/LeadFilter';
import LeadModal from '../components/LeadModal';

export interface Lead {
    _id: string;
    name: string;
    email: string;
    status: 'New' | 'Contacted' | 'Qualified' | 'Lost';
    source: 'Website' | 'Instagram' | 'Referral';
    createdAt: string;
    createdBy: { _id: string; name: string };
}

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(false);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [status, setStatus] = useState('');
    const [source, setSource] = useState('');
    const [sort, setSort] = useState('latest');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLead, setEditingLead] = useState<Lead | null>(null);
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 500);
        return () => clearTimeout(handler);
    }, [search]);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const fetchLeads = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/leads', {
                params: { search: debouncedSearch, status, source, sort, page },
            });
            setLeads(data.leads);
            setTotalPages(data.pagination.pages || 1);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, [debouncedSearch, status, source, sort, page]);

    const handleExportCSV = async () => {
        try {
            const response = await api.get('/leads/export', {
                params: { search: debouncedSearch, status, source, sort },
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'leads.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Export failed', error);
        }
    };

    const openAddModal = () => {
        setEditingLead(null);
        setIsModalOpen(true);
    };

    const openEditModal = (lead: Lead) => {
        setEditingLead(lead);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this lead?')) {
            try {
                await api.delete(`/leads/${id}`);
                fetchLeads();
            } catch (error: any) {
                alert(error.response?.data?.message || 'Delete failed');
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <nav className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Smart Leads</h1>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                                {user?.name} <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md text-xs ml-1">{user?.role}</span>
                            </span>
                            <button
                                onClick={() => setDarkMode(!darkMode)}
                                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                                aria-label="Toggle dark mode"
                            >
                                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                            </button>
                            <button
                                onClick={() => { logout(); navigate('/login'); }}
                                className="flex items-center text-red-600 hover:text-red-700 dark:text-red-400 font-medium"
                            >
                                <LogOut size={18} className="mr-1" /> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                        Leads Management
                    </h2>
                    <div className="flex space-x-3 w-full sm:w-auto">
                        <button onClick={handleExportCSV} className="flex-1 sm:flex-none justify-center flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-sm">
                            <Download size={18} className="mr-2" /> Export CSV
                        </button>
                        <button onClick={openAddModal} className="flex-1 sm:flex-none justify-center flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm">
                            <Plus size={18} className="mr-2" /> Add Lead
                        </button>
                    </div>
                </div>

                <LeadFilter
                    search={search} setSearch={setSearch}
                    status={status} setStatus={setStatus}
                    source={source} setSource={setSource}
                    sort={sort} setSort={setSort}
                />

                <div className="bg-white dark:bg-gray-800 shadow rounded-xl overflow-hidden border dark:border-gray-700">
                    <LeadTable leads={leads} loading={loading} onEdit={openEditModal} onDelete={handleDelete} userRole={user?.role} />

                    {totalPages > 0 && (
                        <div className="px-6 py-4 border-t dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/50">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-4 py-2 border rounded-lg disabled:opacity-50 dark:border-gray-600 dark:text-white bg-white dark:bg-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Previous
                            </button>
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Page {page} of {totalPages}</span>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="px-4 py-2 border rounded-lg disabled:opacity-50 dark:border-gray-600 dark:text-white bg-white dark:bg-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </main>

            {isModalOpen && (
                <LeadModal
                    lead={editingLead}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => { setIsModalOpen(false); fetchLeads(); }}
                />
            )}
        </div>
    );
};
export default Dashboard;
