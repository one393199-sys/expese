import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
} from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import './App.css';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
);

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [recurringExpenses, setRecurringExpenses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showRecurringForm, setShowRecurringForm] = useState(false);
  const [monthlyBudget, setMonthlyBudget] = useState(50000);
  const [categoryBudgets, setCategoryBudgets] = useState({
    food: 15000,
    travel: 10000,
    shopping: 8000,
    bills: 12000,
    miscellaneous: 5000
  });

  const categories = [
    { id: 'food', name: 'Food', icon: '🍽️', color: 'bg-red-100 text-red-600' },
    { id: 'travel', name: 'Travel', icon: '✈️', color: 'bg-blue-100 text-blue-600' },
    { id: 'shopping', name: 'Shopping', icon: '🛍️', color: 'bg-purple-100 text-purple-600' },
    { id: 'bills', name: 'Bills', icon: '💡', color: 'bg-green-100 text-green-600' },
    { id: 'miscellaneous', name: 'Others', icon: '📝', color: 'bg-gray-100 text-gray-600' }
  ];

  const [formData, setFormData] = useState({
    amount: '',
    category: 'food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [recurringFormData, setRecurringFormData] = useState({
    amount: '',
    category: 'food',
    description: '',
    frequency: 'monthly',
    start_date: new Date().toISOString().split('T')[0],
    end_date: ''
  });

  // Sample data for demo
  useEffect(() => {
    const sampleExpenses = [
      {
        id: '1',
        amount: 1200,
        category: 'food',
        description: 'Lunch at restaurant',
        date: '2025-01-15',
        timestamp: new Date('2025-01-15T13:30:00')
      },
      {
        id: '2',
        amount: 800,
        category: 'travel',
        description: 'Auto fare',
        date: '2025-01-15',
        timestamp: new Date('2025-01-15T09:15:00')
      },
      {
        id: '3',
        amount: 2500,
        category: 'shopping',
        description: 'Clothes shopping',
        date: '2025-01-14',
        timestamp: new Date('2025-01-14T16:20:00')
      },
      {
        id: '4',
        amount: 5000,
        category: 'bills',
        description: 'Electricity bill',
        date: '2025-01-13',
        timestamp: new Date('2025-01-13T11:00:00')
      },
      {
        id: '5',
        amount: 3000,
        category: 'food',
        description: 'Grocery shopping',
        date: '2025-01-12',
        timestamp: new Date('2025-01-12T10:00:00')
      },
      {
        id: '6',
        amount: 1500,
        category: 'travel',
        description: 'Bus ticket',
        date: '2025-01-11',
        timestamp: new Date('2025-01-11T14:30:00')
      }
    ];

    const sampleRecurring = [
      {
        id: '1',
        amount: 15000,
        category: 'bills',
        description: 'House Rent',
        frequency: 'monthly',
        start_date: '2025-01-01',
        end_date: '2025-12-31',
        is_active: true
      },
      {
        id: '2',
        amount: 8000,
        category: 'bills',
        description: 'Car EMI',
        frequency: 'monthly',
        start_date: '2025-01-01',
        end_date: '2027-12-31',
        is_active: true
      },
      {
        id: '3',
        amount: 2000,
        category: 'bills',
        description: 'Internet Bill',
        frequency: 'monthly',
        start_date: '2025-01-01',
        end_date: '',
        is_active: true
      }
    ];

    setExpenses(sampleExpenses);
    setRecurringExpenses(sampleRecurring);
  }, []);

  const handleAddExpense = (e) => {
    e.preventDefault();
    const newExpense = {
      id: Date.now().toString(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
      date: formData.date,
      timestamp: new Date()
    };
    setExpenses([newExpense, ...expenses]);
    setFormData({
      amount: '',
      category: 'food',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    setShowAddForm(false);
  };

  const handleAddRecurring = (e) => {
    e.preventDefault();
    const newRecurring = {
      id: Date.now().toString(),
      amount: parseFloat(recurringFormData.amount),
      category: recurringFormData.category,
      description: recurringFormData.description,
      frequency: recurringFormData.frequency,
      start_date: recurringFormData.start_date,
      end_date: recurringFormData.end_date,
      is_active: true
    };
    setRecurringExpenses([newRecurring, ...recurringExpenses]);
    setRecurringFormData({
      amount: '',
      category: 'food',
      description: '',
      frequency: 'monthly',
      start_date: new Date().toISOString().split('T')[0],
      end_date: ''
    });
    setShowRecurringForm(false);
  };

  const getTotalExpenses = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  const getCategoryTotal = (categoryId) => {
    return expenses
      .filter(expense => expense.category === categoryId)
      .reduce((total, expense) => total + expense.amount, 0);
  };

  const getCurrentMonthExpenses = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && 
             expenseDate.getFullYear() === currentYear;
    });
  };

  // Chart data generators
  const getPieChartData = () => {
    const categoryTotals = categories.map(cat => ({
      name: cat.name,
      total: getCategoryTotal(cat.id),
      color: cat.id === 'food' ? '#ef4444' : 
             cat.id === 'travel' ? '#3b82f6' :
             cat.id === 'shopping' ? '#8b5cf6' :
             cat.id === 'bills' ? '#10b981' : '#6b7280'
    }));

    return {
      labels: categoryTotals.map(cat => cat.name),
      datasets: [
        {
          data: categoryTotals.map(cat => cat.total),
          backgroundColor: categoryTotals.map(cat => cat.color),
          borderWidth: 2,
          borderColor: '#fff'
        }
      ]
    };
  };

  const getLineChartData = () => {
    // Group expenses by date
    const expensesByDate = expenses.reduce((acc, expense) => {
      const date = expense.date;
      acc[date] = (acc[date] || 0) + expense.amount;
      return acc;
    }, {});

    const sortedDates = Object.keys(expensesByDate).sort();
    
    return {
      labels: sortedDates,
      datasets: [
        {
          label: 'Daily Expenses',
          data: sortedDates.map(date => expensesByDate[date]),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    };
  };

  // Export functions
  const exportToPDF = () => {
    try {
      const pdf = new jsPDF();
      
      // Header
      pdf.setFontSize(20);
      pdf.text('Expense Report', 20, 20);
      
      // Summary
      pdf.setFontSize(12);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
      pdf.text(`Total Expenses: Rs.${getTotalExpenses().toLocaleString()}`, 20, 45);
      pdf.text(`Budget: Rs.${monthlyBudget.toLocaleString()}`, 20, 55);
      pdf.text(`Remaining: Rs.${(monthlyBudget - getTotalExpenses()).toLocaleString()}`, 20, 65);

      // Category Summary
      const categoryData = categories.map(cat => [
        cat.name,
        `Rs.${getCategoryTotal(cat.id).toLocaleString()}`,
        `Rs.${categoryBudgets[cat.id].toLocaleString()}`,
        `${((getCategoryTotal(cat.id) / categoryBudgets[cat.id]) * 100).toFixed(1)}%`
      ]);

      autoTable(pdf, {
        head: [['Category', 'Spent', 'Budget', 'Usage']],
        body: categoryData,
        startY: 75,
      });

      // Expenses Table
      const expenseData = expenses.slice(0, 20).map(expense => [
        expense.date,
        categories.find(cat => cat.id === expense.category)?.name,
        expense.description,
        `Rs.${expense.amount.toLocaleString()}`
      ]);

      autoTable(pdf, {
        head: [['Date', 'Category', 'Description', 'Amount']],
        body: expenseData,
        startY: pdf.lastAutoTable.finalY + 20,
      });

      // Recurring Expenses
      if (recurringExpenses.length > 0) {
        const recurringData = recurringExpenses.map(recurring => [
          categories.find(cat => cat.id === recurring.category)?.name,
          recurring.description,
          `Rs.${recurring.amount.toLocaleString()}`,
          recurring.frequency,
          recurring.is_active ? 'Active' : 'Inactive'
        ]);

        autoTable(pdf, {
          head: [['Category', 'Description', 'Amount', 'Frequency', 'Status']],
          body: recurringData,
          startY: pdf.lastAutoTable.finalY + 20,
        });
      }

      pdf.save('expense-report.pdf');
      alert('PDF exported successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Error exporting PDF. Please try again.');
    }
  };

  const exportToExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      // Summary Sheet
      const summaryData = [
        ['Expense Summary Report'],
        ['Generated on:', new Date().toLocaleDateString()],
        [],
        ['Total Expenses:', `Rs.${getTotalExpenses().toLocaleString()}`],
        ['Monthly Budget:', `Rs.${monthlyBudget.toLocaleString()}`],
        ['Remaining Budget:', `Rs.${(monthlyBudget - getTotalExpenses()).toLocaleString()}`],
        [],
        ['Category Breakdown:'],
        ['Category', 'Spent', 'Budget', 'Usage %'],
        ...categories.map(cat => [
          cat.name,
          getCategoryTotal(cat.id),
          categoryBudgets[cat.id],
          `${((getCategoryTotal(cat.id) / categoryBudgets[cat.id]) * 100).toFixed(1)}%`
        ])
      ];

      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

      // Expenses Sheet
      const expenseData = [
        ['Date', 'Category', 'Description', 'Amount'],
        ...expenses.map(expense => [
          expense.date,
          categories.find(cat => cat.id === expense.category)?.name,
          expense.description,
          expense.amount
        ])
      ];

      const expenseWs = XLSX.utils.aoa_to_sheet(expenseData);
      XLSX.utils.book_append_sheet(wb, expenseWs, 'Expenses');

      // Recurring Expenses Sheet
      if (recurringExpenses.length > 0) {
        const recurringData = [
          ['Category', 'Description', 'Amount', 'Frequency', 'Start Date', 'End Date', 'Status'],
          ...recurringExpenses.map(recurring => [
            categories.find(cat => cat.id === recurring.category)?.name,
            recurring.description,
            recurring.amount,
            recurring.frequency,
            recurring.start_date,
            recurring.end_date || 'Ongoing',
            recurring.is_active ? 'Active' : 'Inactive'
          ])
        ];

        const recurringWs = XLSX.utils.aoa_to_sheet(recurringData);
        XLSX.utils.book_append_sheet(wb, recurringWs, 'Recurring');
      }

      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(data, 'expense-report.xlsx');
      alert('Excel file exported successfully!');
    } catch (error) {
      console.error('Excel export error:', error);
      alert('Error exporting Excel file. Please try again.');
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img 
            src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwxfHxmaW5hbmNpYWwlMjBkYXNoYm9hcmR8ZW58MHx8fHwxNzU2NzE1MjEzfDA&ixlib=rb-4.1.0&q=85"
            alt="Financial Dashboard"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Expense Tracker</h1>
          <p className="text-blue-100 mb-4">Track your daily expenses and manage your budget effectively</p>
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <p className="text-sm text-blue-100">Total Spent This Month</p>
              <p className="text-2xl font-bold">₹{getTotalExpenses().toLocaleString()}</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <p className="text-sm text-blue-100">Budget Remaining</p>
              <p className="text-2xl font-bold">₹{(monthlyBudget - getTotalExpenses()).toLocaleString()}</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <p className="text-sm text-blue-100">Recurring Monthly</p>
              <p className="text-2xl font-bold">₹{recurringExpenses.filter(r => r.is_active).reduce((sum, r) => sum + r.amount, 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map(category => {
          const spent = getCategoryTotal(category.id);
          const budget = categoryBudgets[category.id];
          const percentage = budget > 0 ? (spent / budget) * 100 : 0;
          
          return (
            <div key={category.id} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-full ${category.color} flex items-center justify-center text-xl`}>
                  {category.icon}
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{category.name}</p>
                  <p className="text-lg font-bold text-gray-800">₹{spent.toLocaleString()}</p>
                </div>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Budget: ₹{budget.toLocaleString()}</span>
                  <span>{percentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${percentage > 90 ? 'bg-red-500' : percentage > 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Expenses & Recurring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Recent Expenses</h2>
            <button 
              onClick={() => setActiveTab('history')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              View All →
            </button>
          </div>
          <div className="space-y-4">
            {expenses.slice(0, 5).map(expense => {
              const category = categories.find(cat => cat.id === expense.category);
              return (
                <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full ${category.color} flex items-center justify-center text-sm`}>
                      {category.icon}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{expense.description}</p>
                      <p className="text-sm text-gray-500">{expense.date} • {category.name}</p>
                    </div>
                  </div>
                  <p className="font-bold text-gray-800">₹{expense.amount.toLocaleString()}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Recurring Expenses</h2>
            <button 
              onClick={() => setActiveTab('recurring')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              View All →
            </button>
          </div>
          <div className="space-y-4">
            {recurringExpenses.slice(0, 4).map(recurring => {
              const category = categories.find(cat => cat.id === recurring.category);
              return (
                <div key={recurring.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full ${category.color} flex items-center justify-center text-sm`}>
                      {category.icon}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{recurring.description}</p>
                      <p className="text-sm text-gray-500">{recurring.frequency} • {category.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800">₹{recurring.amount.toLocaleString()}</p>
                    <p className="text-xs text-green-600">Active</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAddExpense = () => (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">💰</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Add New Expense</h2>
          <p className="text-gray-600">Track your spending to manage your budget better</p>
        </div>

        <form onSubmit={handleAddExpense} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
            <input
              type="number"
              required
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter amount"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.map(category => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setFormData({...formData, category: category.id})}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.category === category.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full ${category.color} flex items-center justify-center mx-auto mb-2`}>
                    {category.icon}
                  </div>
                  <p className="text-sm font-medium text-gray-700">{category.name}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <input
              type="text"
              required
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="What did you spend on?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
          >
            Add Expense
          </button>
        </form>
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Expense History</h2>
        <div className="flex items-center space-x-4">
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option>All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
            <option>This Month</option>
            <option>Last Month</option>
            <option>Last 3 Months</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Date</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Category</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Description</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">Amount</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {expenses.map(expense => {
                const category = categories.find(cat => cat.id === expense.category);
                return (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-700">{expense.date}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className={`w-8 h-8 rounded-full ${category.color} flex items-center justify-center text-sm`}>
                          {category.icon}
                        </div>
                        <span className="text-sm font-medium text-gray-700">{category.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{expense.description}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-800 text-right">₹{expense.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-center">
                      <button className="text-blue-600 hover:text-blue-700 mr-3">Edit</button>
                      <button className="text-red-600 hover:text-red-700">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderRecurring = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Recurring Expenses</h2>
          <p className="text-gray-600">Manage your regular payments like EMI, rent, subscriptions</p>
        </div>
        <button
          onClick={() => setShowRecurringForm(true)}
          className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:from-green-700 hover:to-blue-700"
        >
          + Add Recurring
        </button>
      </div>

      {showRecurringForm && (
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Add New Recurring Expense</h3>
          <form onSubmit={handleAddRecurring} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
              <input
                type="number"
                required
                value={recurringFormData.amount}
                onChange={(e) => setRecurringFormData({...recurringFormData, amount: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter amount"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={recurringFormData.category}
                onChange={(e) => setRecurringFormData({...recurringFormData, category: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <input
                type="text"
                required
                value={recurringFormData.description}
                onChange={(e) => setRecurringFormData({...recurringFormData, description: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., House Rent, Car EMI"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
              <select
                value={recurringFormData.frequency}
                onChange={(e) => setRecurringFormData({...recurringFormData, frequency: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                required
                value={recurringFormData.start_date}
                onChange={(e) => setRecurringFormData({...recurringFormData, start_date: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date (Optional)</label>
              <input
                type="date"
                value={recurringFormData.end_date}
                onChange={(e) => setRecurringFormData({...recurringFormData, end_date: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2 flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setShowRecurringForm(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700"
              >
                Add Recurring Expense
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recurringExpenses.map(recurring => {
          const category = categories.find(cat => cat.id === recurring.category);
          return (
            <div key={recurring.id} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-full ${category.color} flex items-center justify-center text-xl`}>
                  {category.icon}
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 rounded-full text-xs ${recurring.is_active ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {recurring.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              
              <h3 className="font-bold text-gray-800 text-lg mb-2">{recurring.description}</h3>
              <p className="text-gray-600 text-sm mb-3">{category.name} • {recurring.frequency}</p>
              
              <div className="border-t pt-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 text-sm">Amount:</span>
                  <span className="font-bold text-gray-800">₹{recurring.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 text-sm">Start Date:</span>
                  <span className="text-gray-800">{recurring.start_date}</span>
                </div>
                {recurring.end_date && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">End Date:</span>
                    <span className="text-gray-800">{recurring.end_date}</span>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-2 mt-4">
                <button className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded">Edit</button>
                <button className="px-3 py-1 text-red-600 hover:bg-red-50 rounded">Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderBudget = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Budget Management</h2>
        <p className="text-gray-600">Set and manage your monthly budget limits</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overall Budget */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Overall Monthly Budget</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Budget Amount (₹)</label>
              <input
                type="number"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-blue-700">Spent: ₹{getTotalExpenses().toLocaleString()}</span>
                <span className="text-sm text-blue-700">Remaining: ₹{(monthlyBudget - getTotalExpenses()).toLocaleString()}</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all"
                  style={{ width: `${Math.min((getTotalExpenses() / monthlyBudget) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Budgets */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Category Budgets</h3>
          <div className="space-y-4">
            {categories.map(category => {
              const spent = getCategoryTotal(category.id);
              const budget = categoryBudgets[category.id];
              const percentage = budget > 0 ? (spent / budget) * 100 : 0;
              
              return (
                <div key={category.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full ${category.color} flex items-center justify-center text-sm`}>
                        {category.icon}
                      </div>
                      <span className="font-medium text-gray-700">{category.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">₹{spent}</span>
                      <span className="text-sm text-gray-400">/</span>
                      <input
                        type="number"
                        value={budget}
                        onChange={(e) => setCategoryBudgets({
                          ...categoryBudgets,
                          [category.id]: Number(e.target.value)
                        })}
                        className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${
                        percentage > 90 ? 'bg-red-500' : 
                        percentage > 70 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderReports = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Reports & Analytics</h2>
          <p className="text-gray-600">Analyze your spending patterns and export reports</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportToPDF}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 flex items-center space-x-2"
          >
            <span>📄</span>
            <span>Export PDF</span>
          </button>
          <button
            onClick={exportToExcel}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center space-x-2"
          >
            <span>📊</span>
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Spending by Category</h3>
          <div className="h-64 flex items-center justify-center">
            <Pie 
              data={getPieChartData()} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Line Chart */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Daily Spending Trend</h3>
          <div className="h-64">
            <Line 
              data={getLineChartData()} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: function(value) {
                        return '₹' + value.toLocaleString();
                      }
                    }
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 text-center">
          <div className="text-3xl mb-2">🏆</div>
          <h3 className="text-lg font-bold text-gray-800">Highest Expense</h3>
          <p className="text-2xl font-bold text-blue-600 mt-2">
            ₹{Math.max(...expenses.map(e => e.amount)).toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 text-center">
          <div className="text-3xl mb-2">💰</div>
          <h3 className="text-lg font-bold text-gray-800">Average Daily</h3>
          <p className="text-2xl font-bold text-green-600 mt-2">
            ₹{Math.round(getTotalExpenses() / 30).toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 text-center">
          <div className="text-3xl mb-2">📅</div>
          <h3 className="text-lg font-bold text-gray-800">Total Transactions</h3>
          <p className="text-2xl font-bold text-purple-600 mt-2">{expenses.length}</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 text-center">
          <div className="text-3xl mb-2">🔄</div>
          <h3 className="text-lg font-bold text-gray-800">Recurring Total</h3>
          <p className="text-2xl font-bold text-orange-600 mt-2">
            ₹{recurringExpenses.filter(r => r.is_active).reduce((sum, r) => sum + r.amount, 0).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">E</span>
              </div>
              <span className="text-xl font-bold text-gray-800">ExpenseTracker</span>
            </div>
            
            <div className="flex space-x-1">
              {[
                { id: 'dashboard', name: 'Dashboard', icon: '📊' },
                { id: 'add', name: 'Add Expense', icon: '➕' },
                { id: 'history', name: 'History', icon: '📝' },
                { id: 'recurring', name: 'Recurring', icon: '🔄' },
                { id: 'budget', name: 'Budget', icon: '💰' },
                { id: 'reports', name: 'Reports', icon: '📈' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <span className="hidden sm:inline">{tab.icon} {tab.name}</span>
                  <span className="sm:hidden">{tab.icon}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'add' && renderAddExpense()}
        {activeTab === 'history' && renderHistory()}
        {activeTab === 'recurring' && renderRecurring()}
        {activeTab === 'budget' && renderBudget()}
        {activeTab === 'reports' && renderReports()}
      </main>

      {/* Floating Add Button */}
      <button
        onClick={() => setActiveTab('add')}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all flex items-center justify-center text-2xl floating-btn"
      >
        ➕
      </button>
    </div>
  );
};

export default App;