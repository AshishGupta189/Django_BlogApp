import { useRef, useState } from "react";
import { set, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import api from "../config/axios.config";
import defaultProfile from "../static/avatar-placeholder.svg";
import { Link, useNavigate } from "react-router-dom";

const Signup = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  const navigate = useNavigate();
  const fileInputRef = useRef();
  const [preview, setPreview] = useState(defaultProfile);

  const password = watch("password");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("full_name", data.full_name);
      formData.append("email", data.email);
      formData.append("password", data.password);
      formData.append("dob", data.dob);
      if (data.pic?.[0]) {
        formData.append("pic", data.pic[0]);
      }

      const res = await api.post("/signup/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(res.data?.message || "Signup successful!");
      navigate("/login");
    } catch (err) {
      setLoading(false);
      const errors = err.response?.data;

      if (errors) {
        const message = Array.isArray(errors[key])
          ? errors[key][0]
          : errors[key];
        toast.error(message || "Something went wrong, please try again.");
      } else {
        toast.error("Signup failed!");
      }
    }
  };

  return (
    <div className="w-screen h-screen bg-[#dce1e6] flex items-center justify-center">
      <div className="w-full max-w-3xl bg-white rounded-lg shadow p-6 flex flex-col gap-6">
        <h2 className="text-2xl text-center font-bold ">Join Social Network</h2>

        {/* Profile Pic Upload */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-32 h-32 rounded-full overflow-hidden border">
            <img
              src={preview}
              alt="Profile Preview"
              className="w-full h-full object-cover"
            />
          </div>
          <input
            type="file"
            accept="image/*"
            {...register("pic")}
            onChange={handleFileChange}
            ref={fileInputRef}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            {preview ? "Change Profile Pic" : "Upload Profile Pic"}
          </button>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          {/* Full Name */}
          <div className="flex flex-col gap-1">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              {...register("full_name", { required: "Full name is required" })}
              className="border p-2 outline-none rounded"
            />
            {errors.full_name && (
              <p className="text-red-500">{errors.full_name.message}</p>
            )}
          </div>

          {/* DOB + Email */}
          <div className="flex gap-4">
            <div className="flex-1 flex flex-col gap-1">
              <label>Date of Birth</label>
              <input
                type="date"
                {...register("dob", {
                  required: "Date of Birth is required",
                  validate: (value) => {
                    const today = new Date();
                    const dob = new Date(value);
                    if (dob >= today) return "DOB must be in the past";
                    return true;
                  },
                })}
                className="border p-2 outline-none rounded"
              />
              {errors.dob && (
                <p className="text-red-500">{errors.dob.message}</p>
              )}
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <label>Email</label>
              <input
                type="email"
                placeholder="john@doe.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email format",
                  },
                })}
                className="border p-2 outline-none rounded"
              />
              {errors.email && (
                <p className="text-red-500">{errors.email.message}</p>
              )}
            </div>
          </div>

          {/* Password + Confirm Password */}
          <div className="flex gap-4">
            <div className="flex-1 flex flex-col gap-1">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters",
                  },
                })}
                className="border p-2 outline-none rounded"
              />
              {errors.password && (
                <p className="text-red-500">{errors.password.message}</p>
              )}
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm password"
                {...register("password2", {
                  required: "Confirm Password is required",
                  validate: (value) =>
                    value === password || "Passwords do not match",
                })}
                className="border p-2 outline-none rounded"
              />
              {errors.password2 && (
                <p className="text-red-500">{errors.password2.message}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-green-500 text-white p-3 rounded hover:bg-green-600 transition"
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>
        <p className="text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
