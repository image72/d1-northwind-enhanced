import { Link } from "react-router";
import Navigation from "~/components/Navigation";

export default function Index() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Welcome to Northwind
          </h1>
          <p className="mt-4 text-xl text-gray-600">
            A modern database management system built with React Router and Cloudflare D1
          </p>
          <div className="mt-8 flex justify-center space-x-4">
            <Link
              to="/register"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-md text-lg font-medium"
            >
              Get Started
            </Link>
            <Link
              to="/dash"
              className="bg-white hover:bg-gray-50 text-indigo-600 border border-indigo-600 px-6 py-3 rounded-md text-lg font-medium"
            >
              View Dashboard
            </Link>
          </div>
        </div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Suppliers</h3>
            <p className="mt-2 text-gray-600">Manage your supplier relationships</p>
            <Link to="/suppliers" className="mt-4 inline-block text-indigo-600 hover:text-indigo-500">
              View Suppliers →
            </Link>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Customers</h3>
            <p className="mt-2 text-gray-600">Track customer information</p>
            <Link to="/customers" className="mt-4 inline-block text-indigo-600 hover:text-indigo-500">
              View Customers →
            </Link>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Dashboard</h3>
            <p className="mt-2 text-gray-600">Overview of your business</p>
            <Link to="/dash" className="mt-4 inline-block text-indigo-600 hover:text-indigo-500">
              View Dashboard →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}