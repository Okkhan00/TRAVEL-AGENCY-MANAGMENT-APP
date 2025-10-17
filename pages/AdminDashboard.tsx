
import React, { useState, useMemo } from 'react';
import { useData } from '../App';
import { Passenger, PaymentStatus, VisaType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DownloadIcon, FileTextIcon } from '../components/icons';

const StatCard = ({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) => (
    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
        <div className="p-5">
            <div className="flex items-center">
                <div className="flex-shrink-0">
                    {icon}
                </div>
                <div className="ml-5 w-0 flex-1">
                    <dl>
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{title}</dt>
                        <dd className="text-lg font-semibold text-gray-900 dark:text-white">{value}</dd>
                    </dl>
                </div>
            </div>
        </div>
    </div>
);


const AdminDashboard: React.FC = () => {
    const { passengers } = useData();
    const [filters, setFilters] = useState({
        agentName: '',
        serviceType: '',
        paymentStatus: '',
        dateRange: '',
    });

    const filteredPassengers = useMemo(() => {
        return passengers.filter(p => {
            const agentMatch = filters.agentName ? p.agentName === filters.agentName : true;
            const serviceMatch = filters.serviceType ? p.visaType === filters.serviceType : true;
            const statusMatch = filters.paymentStatus ? p.paymentStatus === filters.paymentStatus : true;
            // Date filtering would be more complex, simplified here
            return agentMatch && serviceMatch && statusMatch;
        });
    }, [passengers, filters]);

    const stats = useMemo(() => {
        const totalRevenue = filteredPassengers.reduce((sum, p) => sum + p.totalAmount, 0);
        const totalPaid = filteredPassengers.reduce((sum, p) => sum + p.paidAmount, 0);
        return {
            totalTickets: filteredPassengers.length,
            totalRevenue,
            totalPaid,
            remainingBalance: totalRevenue - totalPaid,
        };
    }, [filteredPassengers]);

    const monthlyData = useMemo(() => {
        const months: { [key: string]: { revenue: number, bookings: number } } = {};
        filteredPassengers.forEach(p => {
            const month = new Date(p.departureDate).toLocaleString('default', { month: 'short', year: 'numeric' });
            if (!months[month]) {
                months[month] = { revenue: 0, bookings: 0 };
            }
            months[month].revenue += p.totalAmount;
            months[month].bookings += 1;
        });
        return Object.keys(months).map(key => ({ name: key, Revenue: months[key].revenue, Bookings: months[key].bookings }));
    }, [filteredPassengers]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const agentNames = [...new Set(passengers.map(p => p.agentName))];

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Admin Dashboard</h1>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                <StatCard title="Total Bookings" value={stats.totalTickets} icon={<FileTextIcon className="h-8 w-8 text-primary-500"/>} />
                <StatCard title="Total Revenue" value={`PKR ${stats.totalRevenue.toLocaleString()}`} icon={<div className="text-2xl font-bold text-green-500">₨</div>} />
                <StatCard title="Total Paid" value={`PKR ${stats.totalPaid.toLocaleString()}`} icon={<div className="text-2xl font-bold text-blue-500">₨</div>} />
                <StatCard title="Balance" value={`PKR ${stats.remainingBalance.toLocaleString()}`} icon={<div className="text-2xl font-bold text-red-500">₨</div>} />
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <select name="agentName" onChange={handleFilterChange} className="w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm">
                        <option value="">All Agents</option>
                        {agentNames.map(name => <option key={name} value={name}>{name}</option>)}
                    </select>
                    <select name="serviceType" onChange={handleFilterChange} className="w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm">
                        <option value="">All Services</option>
                        {Object.values(VisaType).map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                    <select name="paymentStatus" onChange={handleFilterChange} className="w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm">
                        <option value="">All Statuses</option>
                        {Object.values(PaymentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                     <button className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
                        <DownloadIcon className="h-5 w-5 mr-2" />
                        Export Data (PDF/CSV)
                    </button>
                </div>
            </div>

            {/* Chart */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-6">
                 <h2 className="text-lg font-semibold mb-4">Monthly Performance</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                        <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                        <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none' }}/>
                        <Legend />
                        <Bar yAxisId="left" dataKey="Revenue" fill="#8884d8" />
                        <Bar yAxisId="right" dataKey="Bookings" fill="#82ca9d" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default AdminDashboard;
