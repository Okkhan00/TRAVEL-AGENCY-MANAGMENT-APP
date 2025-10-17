
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';

// Types and Enums
import { Role, User, Passenger, PaymentStatus, VisaType } from './types';
// Hooks
import { useLocalStorage } from './hooks/useLocalStorage';

// Components and Pages
import { SunIcon, MoonIcon, PlaneIcon, UserIcon, BuildingIcon, LogOutIcon } from './components/icons';
import Login from './pages/Login';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PassengerPortal from './pages/PassengerPortal';

// --- DUMMY DATA ---
const createDummyData = () => {
    const agents = [
        { id: 'agent-1', username: 'agent1', role: Role.AGENT },
        { id: 'agent-2', username: 'agent2', role: Role.AGENT },
    ];

    const passengers: Passenger[] = [
        {
            id: uuidv4(),
            agentId: 'agent-1',
            agentName: 'agent1',
            passengerName: 'John Doe',
            passportNumber: 'PA1234567',
            cnicNumber: '12345-6789012-3',
            contactNumber: '0300-1234567',
            destination: 'Dubai, UAE',
            ticketNumberOrPNR: 'EK-543',
            departureDate: '2024-08-15',
            returnDate: '2024-08-25',
            visaType: VisaType.VISIT,
            totalAmount: 150000,
            paidAmount: 150000,
            paymentStatus: PaymentStatus.PAID,
            notes: 'Prefers window seat.',
            createdAt: new Date().toISOString(),
        },
        {
            id: uuidv4(),
            agentId: 'agent-1',
            agentName: 'agent1',
            passengerName: 'Jane Smith',
            passportNumber: 'PB9876543',
            cnicNumber: '54321-1234567-8',
            contactNumber: '0321-9876543',
            destination: 'Jeddah, KSA',
            ticketNumberOrPNR: 'SV-789',
            departureDate: '2024-09-01',
            returnDate: '2024-09-15',
            visaType: VisaType.UMRAH,
            totalAmount: 250000,
            paidAmount: 100000,
            paymentStatus: PaymentStatus.PARTIAL,
            createdAt: new Date().toISOString(),
        },
         {
            id: uuidv4(),
            agentId: 'agent-2',
            agentName: 'agent2',
            passengerName: 'Alice Johnson',
            passportNumber: 'PC5554433',
            cnicNumber: '98765-4321098-7',
            contactNumber: '0333-5554433',
            destination: 'Toronto, Canada',
            ticketNumberOrPNR: 'AC-123',
            departureDate: '2024-10-10',
            returnDate: '2025-01-10',
            visaType: VisaType.WORK,
            totalAmount: 450000,
            paidAmount: 0,
            paymentStatus: PaymentStatus.PENDING,
            notes: 'Student visa application in process.',
            createdAt: new Date().toISOString(),
        },
    ];

    return { users: [...agents, { id: 'admin-1', username: 'admin', role: Role.ADMIN }], passengers };
};


// --- THEME CONTEXT ---
type Theme = 'light' | 'dark';
interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}
const ThemeContext = createContext<ThemeContextType | null>(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'light');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'light' ? 'dark' : 'light');
    root.classList.add(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};


// --- AUTH CONTEXT ---
interface AuthContextType {
  user: User | null;
  login: (username: string) => boolean;
  logout: () => void;
}
const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [users] = useLocalStorage('users', createDummyData().users);
    const [user, setUser] = useLocalStorage<User | null>('user', null);

    const login = (username: string): boolean => {
        const foundUser = users.find(u => u.username.toLowerCase() === username.toLowerCase());
        if (foundUser) {
            setUser(foundUser);
            toast.success(`Welcome, ${foundUser.username}!`);
            return true;
        }
        toast.error('Invalid username.');
        return false;
    };

    const logout = () => {
        setUser(null);
        toast.success('Logged out successfully.');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};


// --- DATA CONTEXT ---
interface DataContextType {
  passengers: Passenger[];
  addPassenger: (passenger: Omit<Passenger, 'id' | 'createdAt' | 'agentId' | 'agentName' | 'paymentStatus'>) => void;
  updatePassenger: (passenger: Passenger) => void;
  deletePassenger: (id: string) => void;
}
const DataContext = createContext<DataContextType | null>(null);

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("useData must be used within a DataProvider");
    return context;
};

const DataProvider = ({ children }: { children: React.ReactNode }) => {
    const [passengers, setPassengers] = useLocalStorage<Passenger[]>('passengers', createDummyData().passengers);
    const { user } = useAuth();
    
    const addPassenger = (passengerData: Omit<Passenger, 'id' | 'createdAt' | 'agentId' | 'agentName' | 'paymentStatus'>) => {
        if (!user || user.role !== Role.AGENT) return;
        
        const balance = passengerData.totalAmount - passengerData.paidAmount;
        let paymentStatus: PaymentStatus;
        if (balance <= 0) {
            paymentStatus = PaymentStatus.PAID;
        } else if (passengerData.paidAmount > 0) {
            paymentStatus = PaymentStatus.PARTIAL;
        } else {
            paymentStatus = PaymentStatus.PENDING;
        }

        const newPassenger: Passenger = {
            ...passengerData,
            id: uuidv4(),
            createdAt: new Date().toISOString(),
            agentId: user.id,
            agentName: user.username,
            paymentStatus,
        };
        setPassengers(prev => [...prev, newPassenger]);
        toast.success('Passenger record added!');
    };
    
    const updatePassenger = (updatedPassenger: Passenger) => {
        const balance = updatedPassenger.totalAmount - updatedPassenger.paidAmount;
        let paymentStatus: PaymentStatus;
        if (balance <= 0) {
            paymentStatus = PaymentStatus.PAID;
        } else if (updatedPassenger.paidAmount > 0) {
            paymentStatus = PaymentStatus.PARTIAL;
        } else {
            paymentStatus = PaymentStatus.PENDING;
        }
        updatedPassenger.paymentStatus = paymentStatus;

        setPassengers(prev => prev.map(p => p.id === updatedPassenger.id ? updatedPassenger : p));
        toast.success('Passenger record updated!');
    };

    const deletePassenger = (id: string) => {
        setPassengers(prev => prev.filter(p => p.id !== id));
        toast.success('Passenger record deleted!');
    };

    return (
        <DataContext.Provider value={{ passengers, addPassenger, updatePassenger, deletePassenger }}>
            {children}
        </DataContext.Provider>
    );
};

// --- LAYOUT & NAVBAR ---
const NavLink = ({ to, icon, children }: { to: string, icon: React.ReactNode, children: React.ReactNode }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    const activeClasses = 'bg-primary-700 text-white';
    const inactiveClasses = 'text-gray-300 hover:bg-primary-600 hover:text-white';
    
    return (
        <a href={`#${to}`} className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md ${isActive ? activeClasses : inactiveClasses}`}>
            {icon}
            <span className="ml-3">{children}</span>
        </a>
    );
}

const Layout = ({ children }: { children: React.ReactNode }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
            {user && (
                 <header className="bg-primary-800 dark:bg-gray-800 text-white shadow-md">
                    <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between h-16">
                            <div className="flex items-center">
                                <PlaneIcon className="h-8 w-8 text-white"/>
                                <span className="font-bold text-xl ml-2">TravelPro</span>
                            </div>
                             <div className="hidden md:block">
                                <div className="ml-10 flex items-baseline space-x-4">
                                     {user.role === Role.AGENT && <NavLink to="/agent" icon={<UserIcon className="h-5 w-5"/>}>Agent Dashboard</NavLink>}
                                     {user.role === Role.ADMIN && <NavLink to="/admin" icon={<BuildingIcon className="h-5 w-5"/>}>Admin Dashboard</NavLink>}
                                </div>
                            </div>
                            <div className="flex items-center">
                                <button onClick={toggleTheme} className="p-2 rounded-full text-gray-300 hover:bg-primary-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary-800 focus:ring-white">
                                    {theme === 'light' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
                                </button>
                                <button onClick={logout} className="ml-4 p-2 rounded-full text-gray-300 hover:bg-primary-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary-800 focus:ring-white">
                                    <LogOutIcon className="h-6 w-6"/>
                                </button>
                            </div>
                        </div>
                    </nav>
                </header>
            )}
            <main>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    {children}
                </div>
            </main>
        </div>
    );
};

// --- PROTECTED ROUTE ---
interface ProtectedRouteProps {
// FIX: Changed JSX.Element to React.ReactElement to resolve namespace error.
  children: React.ReactElement;
  allowedRoles?: Role[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
     return <Navigate to="/" replace />;
  }

  return children;
};


// --- APP ---
const App: React.FC = () => {
    return (
      <ThemeProvider>
        <AuthProvider>
            <DataProvider>
                <HashRouter>
                  <Toaster position="top-right" reverseOrder={false} />
                  <Layout>
                      <Routes>
                          <Route path="/" element={<PassengerPortal />} />
                          <Route path="/login" element={<Login />} />

                          <Route path="/agent" element={
                              <ProtectedRoute allowedRoles={[Role.AGENT]}>
                                  <AgentDashboard />
                              </ProtectedRoute>
                          }/>
                          <Route path="/admin" element={
                              <ProtectedRoute allowedRoles={[Role.ADMIN]}>
                                  <AdminDashboard />
                              </ProtectedRoute>
                          }/>

                          <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                  </Layout>
                </HashRouter>
            </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    );
};

export default App;
