"use client";

import React from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mt-8 mb-20">
      {children}
    </div>
  );
}
