import React, { useEffect, useState } from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { FooterData } from '@/types/common';
import { footerApi } from '@/services/api/footerApi';

const Footer = () => {
  const [footerData, setFooterData] = useState<FooterData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await footerApi.getFooterData();
        setFooterData(data);
      } catch (err) {
        setError('Failed to load footer data');
        console.error('Error fetching footer data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFooterData();
  }, []);

  const staticQuickLinks = [
    { id: 'browse', title: 'Browse', url: '/product' },
    { id: 'categories', title: 'Categories', url: '/category' },
    { id: 'about', title: 'About', url: '/page-view?slug=about' },
  ];

  if (isLoading || error) {
    return (
      <footer className="bg-background mt-auto border-t border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-8">
              <h4 className="text-xl font-semibold text-foreground">Quick Links</h4>
              <ul className="space-y-4">
                {staticQuickLinks.map((link) => (
                  <li key={link.id}>
                    <a href={link.url} className="text-muted-foreground hover:text-foreground transition-colors duration-fast ease-standard text-sm">
                      {link.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-8">
              <h4 className="text-xl font-semibold text-foreground">Categories</h4>
              <ul className="space-y-4">
                <li><a href="/category" className="text-muted-foreground hover:text-foreground transition-colors duration-fast ease-standard text-sm">Browse all</a></li>
              </ul>
            </div>
            <div className="space-y-8">
              <h4 className="text-xl font-semibold text-foreground">Contact Us</h4>
              <ul className="space-y-6">
                <li className="flex items-start space-x-4">
                  <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground text-sm">Nairobi, Kenya</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 mt-12">
            <p className="text-center text-muted-foreground text-sm">
              © {new Date().getFullYear()} EasyMarket. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-background mt-auto border-t border-border">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Quick Links */}
          <div className="space-y-8">
            <h4 className="text-xl font-semibold text-foreground">Quick Links</h4>
            <ul className="space-y-4">
              {footerData?.quickLinks?.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    className="text-muted-foreground hover:text-foreground transition-colors duration-fast ease-standard text-sm"
                  >
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-8">
            <h4 className="text-xl font-semibold text-foreground">Categories</h4>
            <ul className="space-y-4">
              {footerData?.categories?.map((category) => (
                <li key={category.id}>
                  <a
                    href={category.url}
                    className="text-muted-foreground hover:text-foreground transition-colors duration-fast ease-standard text-sm"
                  >
                    {category.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div className="space-y-8">
            <h4 className="text-xl font-semibold text-foreground">Contact Us</h4>
            <ul className="space-y-6">
              {footerData?.contactInfo?.address && (
                <li className="flex items-start space-x-4">
                  <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground text-sm">
                    {footerData.contactInfo.address.street && (
                      <>{footerData.contactInfo.address.street},<br /></>
                    )}
                    Nairobi, Kenya
                  </span>
                </li>
              )}
              {footerData?.contactInfo?.phone && (
                <li className="flex items-center space-x-4">
                  <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground text-sm">
                    {footerData.contactInfo.phone}
                  </span>
                </li>
              )}
              {footerData?.contactInfo?.email && (
                <li className="flex items-center space-x-4">
                  <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground text-sm">
                    {footerData.contactInfo.email}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 mt-12">
          <p className="text-center text-muted-foreground text-sm">
            © {new Date().getFullYear()} EasyMarket. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
