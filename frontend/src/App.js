import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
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
      }
    ];
    setExpenses(sampleExpenses);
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

      {/* Recent Expenses */}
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
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Monthly Reports</h2>
        <p className="text-gray-600">Analyze your spending patterns and trends</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart Placeholder */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Spending by Category</h3>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">📊</div>
              <p className="text-gray-500">Pie Chart</p>
              <p className="text-sm text-gray-400">(Chart will be implemented with Chart.js)</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Monthly Trend</h3>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">📈</div>
              <p className="text-gray-500">Line Chart</p>
              <p className="text-sm text-gray-400">(Chart will be implemented with Chart.js)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
        {activeTab === 'budget' && renderBudget()}
        {activeTab === 'reports' && renderReports()}
      </main>

      {/* Floating Add Button */}
      <button
        onClick={() => setActiveTab('add')}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all flex items-center justify-center text-2xl"
      >
        ➕
      </button>
    </div>
  );
};

export default App;