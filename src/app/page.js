"use client";

import { useState, useEffect } from "react";
import { format, addDays } from "date-fns";
import QuotationPreview from "./QuotationPreview";
import ReactDOMServer from "react-dom/server";

export default function QuotationApp() {
  const today = format(new Date(), "yyyy-MM-dd");
  const due = format(addDays(new Date(), 10), "yyyy-MM-dd");

  const [form, setForm] = useState({
    quotationNumber: "",
    issueDate: today,
    dueDate: due,
    clientName: "",
    clientCountry: "",
    title: "",
    deadlineDays: "",
    items: [{ title: "", description: "", price: "" }],
  });

  // ✅ Load saved data from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("quotationForm");
      if (saved) {
        try {
          setForm(JSON.parse(saved));
        } catch {
          console.warn("Failed to parse saved quotation");
        }
      }
    }
  }, []);

  // ✅ Save data to localStorage whenever form changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("quotationForm", JSON.stringify(form));
    }
  }, [form]);

  // ✅ Handlers
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleItemChange = (index, field, value) => {
    const newItems = [...form.items];
    newItems[index][field] = value;
    setForm({ ...form, items: newItems });
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { title: "", description: "", price: "" }],
    });
  };

  const removeItem = (index) => {
    const newItems = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items: newItems });
  };

  // ✅ PDF generation (client-side only)
  const generatePDF = async () => {
    try {
      // Render React component to static HTML
      const html = ReactDOMServer.renderToStaticMarkup(<QuotationPreview form={form} />);
      const fullHtml = `
  <html>
    <head>
      <meta charset="utf-8" />
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body>
      ${html}
    </body>
  </html>
`;

      // Send HTML to API
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: fullHtml }),
      });

      if (!res.ok) throw new Error("PDF generation failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Quotation_${form.quotationNumber || "draft"}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF");
    }
  };

  // ✅ Export current quotation as JSON file
  const exportJSON = () => {
    try {
      const jsonString = JSON.stringify(form, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Quotation_${form.quotationNumber || "draft"}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to export JSON");
    }
  };

  // ✅ Import quotation data from JSON file
  const importJSON = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        // Basic validation to ensure expected structure
        if (!data.items || !Array.isArray(data.items)) {
          throw new Error("Invalid quotation format");
        }
        setForm(data);
        localStorage.setItem("quotationForm", JSON.stringify(data));
        alert("Quotation imported successfully!");
      } catch (err) {
        console.error(err);
        alert("Failed to import JSON file. Make sure it's a valid quotation export.");
      }
    };
    reader.readAsText(file);
  };


  // ✅ Clear all saved data
  const clearData = () => {
    localStorage.removeItem("quotationForm");
    setForm({
      quotationNumber: "",
      issueDate: today,
      dueDate: due,
      clientName: "",
      clientCountry: "",
      title: "",
      deadlineDays: "",
      items: [{ title: "", description: "", price: "" }],
    });
  };

  // ✅ UI
  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <div className="max-w-7xl mx-auto grid grid-cols-2 gap-8">
        {/* LEFT SIDE — FORM */}
        <div className="bg-white p-8 shadow">
          <h1 className="text-2xl font-bold mb-6">Create Quotation</h1>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Quotation Number</label>
                <input
                  name="quotationNumber"
                  type="text"
                  value={form.quotationNumber}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Title</label>
                <input
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Issue Date</label>
                <input
                  name="issueDate"
                  type="date"
                  value={form.issueDate}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Due Date</label>
                <input
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
            </div>

            {/* Client Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Client Name</label>
                <input
                  name="clientName"
                  type="text"
                  value={form.clientName}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Client Country</label>
                <input
                  name="clientCountry"
                  type="text"
                  value={form.clientCountry}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-sm font-medium">Deadline (days)</label>
              <input
                name="deadlineDays"
                type="number"
                value={form.deadlineDays}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            </div>

            {/* Items */}
            <div>
              <label className="block text-lg font-semibold mb-2">Items</label>
              {form.items.map((item, index) => (
                <div key={index} className="border p-4 mb-2 rounded-lg bg-gray-50">
                  <div className="grid grid-cols-3 gap-4 mb-2">
                    <input
                      type="text"
                      placeholder="Title"
                      value={item.title}
                      onChange={(e) => handleItemChange(index, "title", e.target.value)}
                      className="border p-2 rounded col-span-2"
                    />
                    <input
                      type="number"
                      placeholder="Price"
                      value={item.price}
                      onChange={(e) => handleItemChange(index, "price", e.target.value)}
                      className="border p-2 rounded col-span-1"
                    />
                  </div>
                  <textarea
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, "description", e.target.value)}
                    className="border p-2 rounded w-full"
                    style={{ height: "auto" }}
                    rows={Math.max(3, item.description.split("\n").length)}
                  />
                  {form.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-500 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addItem}
                className="text-blue-600 text-sm font-medium mt-2"
              >
                + Add Item
              </button>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 flex-wrap">
              <button
                type="button"
                onClick={generatePDF}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
              >
                Download PDF
              </button>

              <button
                type="button"
                onClick={exportJSON}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
              >
                Export JSON
              </button>

              <label className="bg-yellow-500 text-white px-6 py-2 rounded hover:bg-yellow-600 cursor-pointer">
                Import JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={importJSON}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={clearData}
                className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600"
              >
                Clear Saved Data
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT SIDE — LIVE PREVIEW */}
        <div className="relative">
          <QuotationPreview form={form} />
        </div>
      </div>
    </div>
  );
}
