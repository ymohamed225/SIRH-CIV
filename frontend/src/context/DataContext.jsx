import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [data, setData] = useState({
    employees: [],
    leaves: [],
    recruitment: [],
    attendance: [],
    evaluations: [],
    contracts: [],
    users: [],
    trainings: [],
    documents: [],
    payrollHistory: [],
    applications: [],
    settings: {},
    disciplinaryActions: []
  });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const response = await axios.get('/api/sirh-data');
      const incoming = response.data || {};
      setData({
        employees: incoming.employees || [],
        leaves: incoming.leaves || [],
        recruitment: incoming.recruitment || [],
        attendance: incoming.attendance || [],
        evaluations: incoming.evaluations || [],
        contracts: incoming.contracts || [],
        users: incoming.users || [],
        trainings: incoming.trainings || [],
        documents: incoming.documents || [],
        payrollHistory: incoming.payrollHistory || [],
        applications: incoming.applications || [],
        settings: incoming.settings || {},
        disciplinaryActions: incoming.disciplinaryActions || []
      });
    } catch (error) {
      console.error('Error fetching SIRH data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <DataContext.Provider value={{ data, loading, refreshData: fetchData }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
