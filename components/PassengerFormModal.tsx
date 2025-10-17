
import React, { useState, useEffect } from 'react';
import { Passenger, VisaType, PaymentStatus } from '../types';
import { XIcon } from './icons';
import { toast } from 'react-hot-toast';


interface PassengerFormModalProps {
    isOpen: boolean;
    onClose: () => void;
// FIX: Omitted 'paymentStatus' from the onSave prop type, as it's a calculated field and not part of the form data.
    onSave: (passengerData: Omit<Passenger, 'id' | 'createdAt' | 'agentId' | 'agentName' | 'paymentStatus'>) => void;
    passenger: Passenger | null;
}

const PassengerFormModal: React.FC<PassengerFormModalProps> = ({ isOpen, onClose, onSave, passenger }) => {
    const initialState = {
        passengerName: '',
        passportNumber: '',
        cnicNumber: '',
        contactNumber: '',
        destination: '',
        ticketNumberOrPNR: '',
        departureDate: '',
        returnDate: '',
        visaType: VisaType.VISIT,
        totalAmount: 0,
        paidAmount: 0,
        notes: '',
    };

    const [formData, setFormData] = useState(initialState);
    
    useEffect(() => {
        if (passenger) {
            setFormData({
                passengerName: passenger.passengerName,
                passportNumber: passenger.passportNumber,
                cnicNumber: passenger.cnicNumber,
                contactNumber: passenger.contactNumber,
                destination: passenger.destination,
                ticketNumberOrPNR: passenger.ticketNumberOrPNR,
                departureDate: passenger.departureDate,
                returnDate: passenger.returnDate,
                visaType: passenger.visaType,
                totalAmount: passenger.totalAmount,
                paidAmount: passenger.paidAmount,
                notes: passenger.notes || '',
            });
        } else {
            setFormData(initialState);
        }
    }, [passenger, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const isNumericField = ['totalAmount', 'paidAmount'].includes(name);
        setFormData(prev => ({ ...prev, [name]: isNumericField ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.paidAmount > formData.totalAmount) {
            toast.error("Paid amount cannot be greater than total amount.");
            return;
        }
        if (new Date(formData.returnDate) < new Date(formData.departureDate)) {
             toast.error("Return date cannot be before departure date.");
            return;
        }
        onSave(formData);
    };

    if (!isOpen) return null;
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center sticky top-0 bg-white dark:bg-gray-800 z-10">
                    <h2 className="text-xl font-bold">{passenger ? 'Edit' : 'Add'} Passenger</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                        <XIcon className="w-6 h-6"/>
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Fields */}
                        <div className="md:col-span-2">
                             <label className="block text-sm font-medium">Passenger Name</label>
                            <input type="text" name="passengerName" value={formData.passengerName} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Passport Number</label>
                            <input type="text" name="passportNumber" value={formData.passportNumber} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">CNIC Number</label>
                            <input type="text" name="cnicNumber" value={formData.cnicNumber} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                         <div>
                            <label className="block text-sm font-medium">Contact Number</label>
                            <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">PNR / Ticket No.</label>
                            <input type="text" name="ticketNumberOrPNR" value={formData.ticketNumberOrPNR} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium">Destination</label>
                            <input type="text" name="destination" value={formData.destination} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Departure Date</label>
                            <input type="date" name="departureDate" value={formData.departureDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Return Date</label>
                            <input type="date" name="returnDate" value={formData.returnDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Visa Type</label>
                            <select name="visaType" value={formData.visaType} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm">
                                {Object.values(VisaType).map(type => <option key={type} value={type}>{type}</option>)}
                            </select>
                        </div>
                        <div className="md:col-span-2 border-t pt-4 mt-4 dark:border-gray-700 grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-medium">Total Amount (PKR)</label>
                                <input type="number" name="totalAmount" value={formData.totalAmount} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Paid Amount (PKR)</label>
                                <input type="number" name="paidAmount" value={formData.paidAmount} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium">Balance (PKR)</label>
                                <input type="number" value={formData.totalAmount - formData.paidAmount} readOnly className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 dark:bg-gray-600 dark:border-gray-500 shadow-sm"/>
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium">Notes (optional)</label>
                            <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} className="mt-1 block w-full rounded-md border-gray-300 dark:bg-gray-700 dark:border-gray-600 shadow-sm"/>
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 dark:bg-gray-900 flex justify-end gap-4 sticky bottom-0 z-10">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md border dark:border-gray-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 rounded-md border border-transparent bg-primary-600 text-white hover:bg-primary-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PassengerFormModal;
