import React, { useState } from "react";
import axios from "axios";

export default function ImageUpload() {
  const [file, setFile] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select a file");
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await axios.post("http://localhost:5000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setData(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      alert("Error uploading image");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full flex flex-col items-center">
        {/* Centered heading */}
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          AI Image Caption Generator
        </h2>

        <input
          type="file"
          onChange={handleFileChange}
          className="w-full text-gray-700 mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
        />

        <button
          onClick={handleUpload}
          disabled={loading}
          className={`w-full py-2 px-4 rounded-xl text-white font-semibold transition-all duration-300 ${
            loading ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"
          }`}
        >
          {loading ? "Uploading..." : "Upload"}
        </button>

        {data && (
          <div className="mt-8 w-full flex flex-col items-center">
            <h3 className="text-lg font-semibold text-gray-700 mb-3 text-center">
              Uploaded Image
            </h3>
            <img
              src={data.imageUrl}
              alt="Uploaded"
              className="rounded-xl shadow-lg w-full object-cover max-h-96"
            />
            <p className="mt-4 text-gray-600 italic text-center px-4">
              {data.aiCaption}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
