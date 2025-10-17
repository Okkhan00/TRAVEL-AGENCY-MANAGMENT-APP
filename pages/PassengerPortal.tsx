
import React, { useState } from 'react';
import { useData } from '../App';
import { Passenger } from '../types';
import { SearchIcon, PlaneIcon, DownloadIcon } from '../components/icons';
import { toast } from 'react-hot-toast';

const PassengerDetailCard = ({ passenger }: { passenger: Passenger }) => {
    const remainingBalance = passenger.totalAmount - passenger.paidAmount;

    return (
        <div className="mt-8 bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden animate-fade-in">
            <div className="bg-primary-600 p-4 text-white">
                <h3 className="text-xl font-bold">Booking Details</h3>
                <p>PNR/Ticket: {passenger.ticketNumberOrPNR}</p>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300">Passenger Info</h4>
                    <p><strong>Name:</strong> {passenger.passengerName}</p>
                    <p><strong>Passport:</strong> {passenger.passportNumber}</p>
                </div>
                 <div>
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300">Travel Details</h4>
                    <p><strong>Destination:</strong> {passenger.destination}</p>
                    <p><strong>Departure:</strong> {new Date(passenger.departureDate).toLocaleDateString()}</p>
                    <p><strong>Return:</strong> {new Date(passenger.returnDate).toLocaleDateString()}</p>
                </div>
                 <div className="md:col-span-2">
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300">Payment Status</h4>
                    <div className="mt-2 bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2"><span>Total Amount:</span> <span>PKR {passenger.totalAmount.toLocaleString()}</span></div>
                        <div className="flex justify-between items-center mb-2"><span>Paid Amount:</span> <span className="text-green-500">PKR {passenger.paidAmount.toLocaleString()}</span></div>
                        <div className="flex justify-between items-center font-bold"><span>Remaining:</span> <span className="text-red-500">PKR {remainingBalance.toLocaleString()}</span></div>
                        <div className={`mt-4 text-center p-2 rounded-md font-semibold text-sm ${
                            passenger.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' :
                            passenger.paymentStatus === 'Partial' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                        }`}>
                            {passenger.paymentStatus}
                        </div>
                    </div>
                </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700 text-center">
                 <button className="inline-flex items-center justify-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700">
                    <DownloadIcon className="h-5 w-5 mr-2"/> Download E-Ticket
                </button>
            </div>
        </div>
    );
};


const PassengerPortal: React.FC = () => {
    const { passengers } = useData();
    const [pnr, setPnr] = useState('');
    const [name, setName] = useState('');
    const [foundPassenger, setFoundPassenger] = useState<Passenger | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const result = passengers.find(p => 
            p.ticketNumberOrPNR.toLowerCase() === pnr.toLowerCase() &&
            p.passengerName.toLowerCase().includes(name.toLowerCase())
        );

        if (result) {
            setFoundPassenger(result);
            toast.success("Booking found!");
        } else {
            setFoundPassenger(null);
            toast.error("No booking found with these details.");
        }
    };

    return (
        <div className="container mx-auto px-4 py-10">
            <div className="max-w-2xl mx-auto text-center">
                <PlaneIcon className="mx-auto h-12 w-auto text-primary-600" />
                <h1 className="mt-4 text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">
                    Find Your Booking
                </h1>
                <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
                    Enter your PNR/Ticket Number and Last Name to view your travel details.
                </p>
                 <div className="mt-4">
                    <a href="#/login" className="text-primary-600 hover:text-primary-500 font-medium">
                        Agent or Admin Login
                    </a>
                </div>
            </div>

            <div className="mt-8 max-w-lg mx-auto">
                <form onSubmit={handleSearch} className="bg-white dark:bg-gray-800 p-8 shadow-md rounded-lg space-y-6">
                    <div>
                        <label htmlFor="pnr" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            PNR or Ticket Number
                        </label>
                        <div className="mt-1">
                            <input
                                type="text"
                                name="pnr"
                                id="pnr"
                                value={pnr}
                                onChange={(e) => setPnr(e.target.value)}
                                className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                                placeholder="e.g., EK-543"
                                required
                            />
                        </div>
                    </div>
                     <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Passenger Last Name
                        </label>
                        <div className="mt-1">
                            <input
                                type="text"
                                name="name"
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                                placeholder="e.g., Smith"
                                required
                            />
                        </div>
                    </div>
                     <div>
                        <button
                            type="submit"
                            className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                            <SearchIcon className="h-5 w-5 mr-2" />
                            Search
                        </button>
                    </div>
                </form>

                {foundPassenger && <PassengerDetailCard passenger={foundPassenger} />}
            </div>
        </div>
    );
};

export default PassengerPortal;
