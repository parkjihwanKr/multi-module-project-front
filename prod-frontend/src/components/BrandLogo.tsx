import logoImage from "../asset/logo/meme_commerce_main_image_488.png";

export default function BrandLogo() {
  return (
    <a className="brand" href="/" aria-label="MemeCommerce 홈">
      <img className="brand-logo" src={logoImage} alt="" aria-hidden="true" />
      <span className="brand-wordmark">
        <strong>MEMECOMMERCE</strong>
        <small>MARKET</small>
      </span>
    </a>
  );
}
