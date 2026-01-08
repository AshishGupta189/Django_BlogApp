import { Link } from "react-router-dom";

const NoPageFound = () => {
  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-black text-white px-4">
      
      {/* Big 404 */}
      <h1 className="text-[120px] font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">
        404
      </h1>

      {/* Message */}
      <h2 className="text-3xl font-semibold mt-2">
        Page Not Found
      </h2>

      <p className="text-gray-400 mt-3 text-center max-w-md">
        The page you are looking for doesn’t exist or has been moved.
        Please check the URL or go back to safety.
      </p>

      {/* Button */}
      <Link
        to="/login"
        className="mt-8 px-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 transition font-medium"
      >
        Go Back Home
      </Link>
    </div>
  );
};

export default NoPageFound;
