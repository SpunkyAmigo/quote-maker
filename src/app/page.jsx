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
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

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
      const html = ReactDOMServer.renderToStaticMarkup(
        <QuotationPreview form={form} />
      );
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
        alert(
          "Failed to import JSON file. Make sure it's a valid quotation export."
        );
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
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Quotation Maker</h1>
            <p className="text-sm text-gray-600">
              View the source on{" "}
              <a
                href="https://github.com/SpunkyAmigo/unicode-editor"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:no-underline"
              >
                GitHub
              </a>
              .
            </p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">
                  Quotation Number
                </label>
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
                <label className="block text-sm font-medium">
                  Client Country
                </label>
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
              <label className="block text-sm font-medium">
                Deadline (days)
              </label>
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
                <div
                  key={index}
                  className="border p-4 mb-2 rounded-lg bg-gray-50"
                >
                  <div className="grid grid-cols-3 gap-4 mb-2">
                    <input
                      type="text"
                      placeholder="Title"
                      value={item.title}
                      onChange={(e) =>
                        handleItemChange(index, "title", e.target.value)
                      }
                      className="border p-2 rounded col-span-2"
                    />
                    <input
                      type="number"
                      placeholder="Price"
                      value={item.price}
                      onChange={(e) =>
                        handleItemChange(index, "price", e.target.value)
                      }
                      className="border p-2 rounded col-span-1"
                    />
                  </div>
                  <textarea
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) =>
                      handleItemChange(index, "description", e.target.value)
                    }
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
            <div className="flex gap-3 flex-wrap">
              {/* Download PDF Button */}
              <button
                type="button"
                onClick={generatePDF}
                className="group flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 active:ring-2 active:ring-emerald-300/50 px-5 py-2.5 rounded-lg transition-all duration-200 hover:shadow-sm cursor-pointer"
              >
                <svg
                  className="w-4 h-4 opacity-70 group-hover:opacity-100"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v12a2 2 0 01-2 2z"
                  />
                </svg>
                <span className="font-medium">Download PDF</span>
              </button>

              {/* Export JSON Button */}
              <button
                type="button"
                onClick={exportJSON}
                className="group flex items-center gap-2 bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 hover:border-sky-300 active:ring-2 active:ring-sky-300/50 px-5 py-2.5 rounded-lg transition-all duration-200 hover:shadow-sm cursor-pointer"
              >
                <svg
                  className="w-4 h-4 opacity-70 group-hover:opacity-100"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <span className="font-medium">Export JSON</span>
              </button>

              {/* Import JSON Button */}
              <label className="group flex items-center gap-2 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 hover:border-amber-300 active:ring-2 active:ring-amber-300/50 px-5 py-2.5 rounded-lg transition-all duration-200 hover:shadow-sm cursor-pointer">
                <svg
                  className="w-4 h-4 opacity-70 group-hover:opacity-100"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
                  />
                </svg>
                <span className="font-medium">Import JSON</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={importJSON}
                  className="hidden"
                />
              </label>

              {/* Clear Data Button */}
              <button
                type="button"
                onClick={clearData}
                className="group flex items-center gap-2 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 hover:border-rose-300 active:ring-2 active:ring-rose-300/50 px-5 py-2.5 rounded-lg transition-all duration-200 hover:shadow-sm cursor-pointer"
              >
                <svg
                  className="w-4 h-4 opacity-70 group-hover:opacity-100"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                <span className="font-medium">Clear Data</span>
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
