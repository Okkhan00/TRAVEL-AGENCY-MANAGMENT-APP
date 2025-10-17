
import React from 'react';
import { Passenger, PaymentStatus } from '../types';
import { EditIcon, TrashIcon, DownloadIcon } from './icons';

interface PassengerTableProps {
    passengers: Passenger[];
    onEdit: (passenger: Passenger) => void;
    onDelete: (id: string) => void;
}

const PassengerTable: React.FC<PassengerTableProps> = ({ passengers, onEdit, onDelete }) => {
    
    const getStatusBadge = (status: PaymentStatus) => {
        switch (status) {
            case PaymentStatus.PAID:
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case PaymentStatus.PENDING:
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            case PaymentStatus.PARTIAL:
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };
    
    if (passengers.length === 0) {
        return <div className="text-center py-10 text-gray-500 dark:text-gray-400">No passenger records found.</div>
    }

    return (
        <div className="flex flex-col">
            <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                    <div className="shadow overflow-hidden border-b border-gray-200 dark:border-gray-700 sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Passenger / PNR</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Destination / Dates</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Financials</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                    <th scope="col" className="relative px-6 py-3">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {passengers.map((p) => (
                                    <tr key={p.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">{p.passengerName}</div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">{p.ticketNumberOrPNR}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 dark:text-white">{p.destination}</div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">{p.departureDate} to {p.returnDate}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            <div>Total: <span className="font-semibold text-gray-900 dark:text-white">{p.totalAmount.toLocaleString()}</span></div>
                                            <div>Paid: <span className="font-semibold text-green-600 dark:text-green-400">{p.paidAmount.toLocaleString()}</span></div>
                                            <div>Balance: <span className="font-semibold text-red-600 dark:text-red-400">{(p.totalAmount - p.paidAmount).toLocaleString()}</span></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(p.paymentStatus)}`}>
                                                {p.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end space-x-2">
                                                <button className="text-gray-400 hover:text-primary-500"><DownloadIcon className="w-5 h-5"/></button>
                                                <button onClick={() => onEdit(p)} className="text-gray-400 hover:text-indigo-500"><EditIcon className="w-5 h-5"/></button>
                                                <button onClick={() => onDelete(p.id)} className="text-gray-400 hover:text-red-500"><TrashIcon className="w-5 h-5"/></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PassengerTable;
