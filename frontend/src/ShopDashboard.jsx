import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios'; // Direct axios for now
import printJS from 'print-js';
import { Printer, Clock, FileText, Search, Check, CheckCircle2, Eye, ArrowUpDown, ArrowUp, ArrowDown, Settings, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './lib/utils'; // Make sure you created this file!

// --- SUB-COMPONENTS (Inline for simplicity) ---

const Badge = ({ children, color = 'slate' }) => {
    const colors = {
        slate: 'bg-slate-100 text-slate-700',
        purple: 'bg-purple-100 text-purple-700',
        rose: 'bg-rose-100 text-rose-700',
        indigo: 'bg-indigo-100 text-indigo-700',
        blue: 'bg-blue-100 text-blue-700',
        emerald: 'bg-emerald-100 text-emerald-700',
        amber: 'bg-amber-100 text-amber-700',
    };
    return <span className={cn("px-2 py-0.5 rounded text-xs font-medium", colors[color] || colors.slate)}>{children}</span>;
};

const FilterTab = ({ children, active, onClick, count, color = 'slate' }) => (
    <button
        onClick={onClick}
        className={cn(
            "px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2",
            active ? "bg-slate-900 text-white shadow-lg" : "bg-white/50 text-slate-600 hover:bg-white/80 border border-white/60"
        )}
    >
        {children}
        <span className={cn("text-xs px-2 py-0.5 rounded-full", active ? "bg-white/20" : `bg-${color}-100 text-${color}-700`)}>
            {count}
        </span>
    </button>
);

// --- MAIN COMPONENT ---

const ShopDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('newest');

    // 1. Fetch Orders (Mapped to New Backend)
    const fetchOrders = async () => {
        try {
            // Using the Proxy URL we setup earlier
            const res = await axios.get('/api/v1/shop/1/orders');
            
            // MAP DATA: Convert Backend format to UI format
            const mappedOrders = res.data.map(order => ({
                id: order.order_id,
                short_code: order.short_code, // New Backend has this
                status: 'PENDING', // Currently backend only sends pending, but we can fix that
                created_at: order.created_at,
                total_amount: order.total_amount,
                items: [{ // Flattening the structure since new backend returns flattened list
                    id: order.item_id,
                    file_name: order.original_name, // Mapping Name
                    file_url: order.system_filename, // Mapping UUID
                    page_count: order.pages,
                    is_color: order.color_mode === 'COLOR', // Mapping Boolean
                    is_duplex: order.side_mode === 'DUPLEX',
                    copies: 1, // Defaulting copies (Backend needs to support this later)
                    status: 'PENDING'
                }]
            }));

            // Since our current API returns a list of ITEMS (flattened), 
            // we need to group them by Order ID to match this UI.
            // For the MVP right now, let's just accept the flat list 
            // but display them as individual cards.
            setOrders(mappedOrders);
            
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 5000);
        return () => clearInterval(interval);
    }, []);

    // 2. Printing Logic (Using Proxy)
    const handlePrint = (systemFilename) => {
        console.log("Printing:", systemFilename);
        printJS({
            printable: `/uploads/${systemFilename}`, // Proxy path
            type: 'pdf',
            showModal: true,
            modalMessage: 'Retrieving Document...'
        });
    };

    const handleMarkDone = async (orderId) => {
        if(!confirm("Mark order as completed?")) return;
        try {
            await axios.patch(`/api/v1/order/${orderId}/complete`);
            fetchOrders();
        } catch (error) {
            alert("Failed to update status");
        }
    };

    // 3. Filter & Sort Logic
    const processedOrders = useMemo(() => {
        let result = orders.filter(order => {
            const matchesFilter = filter === 'ALL' || order.status === filter;
            const matchesSearch = searchQuery === '' || 
                order.short_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                order.items[0].file_name.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesFilter && matchesSearch;
        });

        if (sortBy === 'newest') result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        if (sortBy === 'oldest') result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

        return result;
    }, [orders, filter, searchQuery, sortBy]);

    return (
        <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
            <div className="max-w-7xl mx-auto">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">Command Center</h1>
                        <p className="text-slate-500 mt-2 text-lg">Live print queue monitoring.</p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        {/* Search Bar */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search (Code or File)..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm w-64"
                            />
                        </div>

                        {/* Live Indicator */}
                        <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-2 rounded-full border border-emerald-100 shadow-sm">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            Live
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex gap-2 mb-6">
                    <FilterTab active={filter === 'ALL'} onClick={() => setFilter('ALL')} count={orders.length}>All Orders</FilterTab>
                    <FilterTab active={filter === 'PENDING'} onClick={() => setFilter('PENDING')} count={orders.filter(o => o.status === 'PENDING').length} color="amber">Pending</FilterTab>
                </div>

                {/* GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {processedOrders.map((order, index) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden hover:shadow-2xl transition-all"
                            >
                                {/* Status Color Bar */}
                                <div className={cn("h-1 w-full", "bg-gradient-to-r from-blue-500 to-indigo-500")}></div>

                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <span className="font-mono text-xs font-bold text-slate-400 uppercase tracking-wider">Pickup Code</span>
                                            <p className="text-3xl font-bold text-slate-900">{order.short_code}</p>
                                        </div>
                                        <button onClick={() => handleMarkDone(order.id)} className="text-xs font-bold bg-slate-100 hover:bg-green-100 text-slate-600 hover:text-green-700 px-3 py-1 rounded-full transition-colors">
                                            Mark Done
                                        </button>
                                    </div>

                                    {/* Items List */}
                                    <div className="space-y-3">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                                <div className="flex items-center gap-3 mb-3">
                                                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                                        <FileText className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-900 truncate" title={item.file_name}>{item.file_name}</p>
                                                        <div className="flex gap-2 mt-1">
                                                            <Badge color="purple">{item.page_count}pg</Badge>
                                                            <Badge color={item.is_color ? "rose" : "slate"}>{item.is_color ? "Color" : "B&W"}</Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <button
                                                    onClick={() => handlePrint(item.file_url)}
                                                    className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-blue-600 text-white py-2 rounded-lg font-medium transition-all active:scale-95"
                                                >
                                                    <Printer className="w-4 h-4" />
                                                    Print Now
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                {/* Footer */}
                                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-sm text-slate-500">
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5" />
                                        {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </div>
                                    <div className="font-bold text-slate-900 text-lg">₹{order.total_amount}</div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default ShopDashboard;