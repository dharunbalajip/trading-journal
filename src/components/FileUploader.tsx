"use client";

import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileSpreadsheet } from "lucide-react";

interface FileUploaderProps {
  onFileLoaded: (data: ArrayBuffer) => void;
}

export function FileUploader({ onFileLoaded }: FileUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      const file = acceptedFiles[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result;
        if (data instanceof ArrayBuffer) {
          onFileLoaded(data);
        }
      };
      reader.readAsArrayBuffer(file);
    },
    [onFileLoaded]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        relative cursor-pointer rounded-xl border-2 border-dashed p-12
        transition-all duration-300 ease-in-out
        ${
          isDragActive
            ? "border-blue-500 bg-blue-500/10 scale-[1.02]"
            : "border-border hover:border-blue-500/50 hover:bg-secondary/50"
        }
      `}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center gap-4 text-center">
        <div
          className={`rounded-full p-4 transition-colors ${
            isDragActive ? "bg-blue-500/20" : "bg-secondary"
          }`}
        >
          {isDragActive ? (
            <FileSpreadsheet className="h-10 w-10 text-blue-400" />
          ) : (
            <Upload className="h-10 w-10 text-muted-foreground" />
          )}
        </div>
        <div>
          <p className="text-lg font-semibold">
            {isDragActive
              ? "Drop your Excel file here..."
              : "Drag & drop your broker's .xlsx file"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            or click to browse. Supports Groww export format.
          </p>
        </div>
      </div>
    </div>
  );
}
