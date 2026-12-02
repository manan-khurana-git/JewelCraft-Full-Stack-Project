
import {
  Camera,
  Mail,
  MapPin,
} from "lucide-react";

function Footer() {
  return (
    <footer
      id="footer"
      className="bg-[#30291F] text-[#E9DFCD] mt-20"
    >

      <div className="site-container px-5 lg:px-10 py-16">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>

            <h2 className="text-2xl font-serif tracking-widest text-[#D3B47B]">
              JEWELCRAFT
            </h2>

            <p className="text-xs tracking-widest mt-2">
              YOUR JEWELLERY, YOUR DESIGN
            </p>

            <p className="text-sm text-[#B9AE9C] mt-6 leading-7">
              Crafting timeless elegance through jewellery
              that reflects your personality and style.
            </p>

            <div className="flex gap-5 mt-6">
              <Camera size={19} />
              <Mail size={19} />
            </div>

          </div>

          {/* Explore */}
          <div>

            <h3 className="text-[#D3B47B] font-serif text-lg mb-6">
              Explore
            </h3>

            <div className="flex flex-col gap-4 text-sm text-[#B9AE9C]">

              <a href="/" className="hover:text-[#D3B47B] transition">
                Home
              </a>

              <a href="#collections" className="hover:text-[#D3B47B] transition">
                Collections
              </a>

              <a href="#products" className="hover:text-[#D3B47B] transition">
                Shop Jewellery
              </a>

              <a href="#custom-design" className="hover:text-[#D3B47B] transition">
                Custom Design
              </a>

            </div>

          </div>

          {/* Customer Care */}
          <div>

            <h3 className="text-[#D3B47B] font-serif text-lg mb-6">
              Customer Care
            </h3>

            <div className="flex flex-col gap-4 text-sm text-[#B9AE9C]">

              <a href="#about" className="hover:text-[#D3B47B] transition">
                About Us
              </a>

              <a href="#footer" className="hover:text-[#D3B47B] transition">
                Shipping Policy
              </a>

              <a href="#footer" className="hover:text-[#D3B47B] transition">
                Return Policy
              </a>

              <a href="mailto:support@jewelcraft.in" className="hover:text-[#D3B47B] transition">
                Contact Us
              </a>

            </div>

          </div>

          {/* Contact */}
          <div>

            <h3 className="text-[#D3B47B] font-serif text-lg mb-6">
              Get In Touch
            </h3>

            <div className="flex gap-3 items-center text-sm text-[#B9AE9C] mb-5">
              <Mail size={17} />
              support@jewelcraft.in
            </div>

            <div className="flex gap-3 items-center text-sm text-[#B9AE9C]">
              <MapPin size={17} />
              India
            </div>

          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-[#554B3D] mt-14 pt-7 flex flex-col sm:flex-row justify-between gap-4 text-xs text-[#B9AE9C]">

          <p>© 2026 JewelCraft. All rights reserved.</p>

          <p>Designed with elegance. Made with love.</p>

        </div>

      </div>

    </footer>
  );
}

export default Footer;
