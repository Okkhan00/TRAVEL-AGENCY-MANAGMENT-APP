
import React, { useState, useMemo } from 'react';
import { useAuth, useData } from '../App';
import { Passenger, VisaType } from '../types';
import { PlusIcon, SearchIcon } from '../components/icons';
import PassengerFormModal from '../components/PassengerFormModal';
import PassengerTable from '../components/PassengerTable';

const AgentDashboard: React.FC = () => {
    const { user } = useAuth();
    const { passengers, addPassenger, updatePassenger, deletePassenger } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPassenger, setEditingPassenger] = useState<Passenger | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const agentPassengers = useMemo(() => {
        return passengers.filter(p => p.agentId === user?.id);
    }, [passengers, user]);
    
    const filteredPassengers = useMemo(() => {
        if (!searchTerm) return agentPassengers;
        const lowercasedFilter = searchTerm.toLowerCase();
        return agentPassengers.filter(item =>
            item.passengerName.toLowerCase().includes(lowercasedFilter) ||
            item.passportNumber.toLowerCase().includes(lowercasedFilter) ||
            item.ticketNumberOrPNR.toLowerCase().includes(lowercasedFilter)
        );
    }, [agentPassengers, searchTerm]);


    const handleAdd = () => {
        setEditingPassenger(null);
        setIsModalOpen(true);
    };

    const handleEdit = (passenger: Passenger) => {
        setEditingPassenger(passenger);
        setIsModalOpen(true);
    };

// FIX: Updated handleSave to expect passengerData without paymentStatus, aligning with the form modal and data context logic.
    const handleSave = (passengerData: Omit<Passenger, 'id' | 'createdAt' | 'agentId' | 'agentName' | 'paymentStatus'>) => {
        if (editingPassenger) {
            updatePassenger({ ...editingPassenger, ...passengerData });
        } else {
            addPassenger(passengerData);
        }
        setIsModalOpen(false);
        setEditingPassenger(null);
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="sm:flex sm:items-center sm:justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Agent Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Welcome, {user?.username}. Manage your passenger records here.</p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                     <button
                        type="button"
                        onClick={handleAdd}
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 sm:w-auto"
                    >
                        <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                        Add Passenger
                    </button>
                </div>
            </div>
            
            <div className="mb-4">
                 <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                         <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by Name, Passport, or PNR..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full rounded-md border border-gray-300 bg-white dark:bg-gray-800 dark:border-gray-600 py-2 pl-10 pr-3 leading-5 placeholder-gray-500 dark:placeholder-gray-400 focus:border-primary-500 focus:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-primary-500 sm:text-sm"
                    />
                </div>
            </div>

            <PassengerTable 
                passengers={filteredPassengers}
                onEdit={handleEdit}
                onDelete={deletePassenger}
            />

            {isModalOpen && (
                 <PassengerFormModal
                    isOpen={isModalOpen}
                    onClose={() => { setIsModalOpen(false); setEditingPassenger(null); }}
                    onSave={handleSave}
                    passenger={editingPassenger}
                />
            )}
        </div>
    );
};

export default AgentDashboard;
