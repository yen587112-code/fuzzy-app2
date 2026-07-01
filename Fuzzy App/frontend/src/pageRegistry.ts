import type { ComponentType } from 'react'
import AdminDashboardPage from './pages/AdminDashboardPage'
import CartPage from './pages/CartPage'
import CategoriesPage from './pages/CategoriesPage'
import CheckoutPage from './pages/CheckoutPage'
import CouponPage from './pages/CouponPage'
import CreateAccountPage from './pages/CreateAccountPage'
import EmptyCartPage from './pages/EmptyCartPage'
import EmptyNotificationPage from './pages/EmptyNotificationPage'
import EmptyOrderHistoryPage from './pages/EmptyOrderHistoryPage'
import EmptySearchPage from './pages/EmptySearchPage'
import EmptyWishlistPage from './pages/EmptyWishlistPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import HelpPage from './pages/HelpPage'
import Home from './pages/Home'
import LandingPage from './pages/LandingPage'
import LanguagePage from './pages/LanguagePage'
import LoginPage from './pages/LoginPage'
import ManageAddressPage from './pages/ManageAddressPage'
import ManageDeliveryAddressPage from './pages/ManageDeliveryAddressPage'
import ManagePaymentPage from './pages/ManagePaymentPage'
import NePage from './pages/NePage'
import NewAddressPage from './pages/NewAddressPage'
import NewCardPage from './pages/NewCardPage'
import NotificationPage from './pages/NotificationPage'
import OrderDetailsPage from './pages/OrderDetailsPage'
import OrderHistoryPage from './pages/OrderHistoryPage'
import OrderTrackingPage from './pages/OrderTrackingPage'
import OtherSettingPage from './pages/OtherSettingPage'
import OtpPage from './pages/OtpPage'
import PageListingPage from './pages/PageListingPage'
import PaymentPage from './pages/PaymentPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import Product2DetailsPage from './pages/Product2DetailsPage'
import ProfileSettingPage from './pages/ProfileSettingPage'
import ProfilePage from './pages/ProfilePage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import SearchPage from './pages/SearchPage'
import SettingPage from './pages/SettingPage'
import ShippingAddressPage from './pages/ShippingAddressPage'
import ShippingPage from './pages/ShippingPage'
import ShopPage from './pages/ShopPage'
import TermsConditionsPage from './pages/TermsConditionsPage'
import VoucherPage from './pages/VoucherPage'
import WishlistPage from './pages/WishlistPage'

export type PageConfig = {
  title: string
  bodyClass: string
  Component: ComponentType
}

export const pages: Record<string, PageConfig> = {
  'admin-dashboard': { title: 'admin-dashboard.html', bodyClass: '', Component: AdminDashboardPage },
  'cart': { title: 'cart.html', bodyClass: '', Component: CartPage },
  'categories': { title: 'categories.html', bodyClass: '', Component: CategoriesPage },
  'checkout': { title: 'checkout.html', bodyClass: '', Component: CheckoutPage },
  'coupon': { title: 'coupon.html', bodyClass: '', Component: CouponPage },
  'create-account': { title: 'create-account.html', bodyClass: 'auth-body', Component: CreateAccountPage },
  'empty-cart': { title: 'empty-cart.html', bodyClass: '', Component: EmptyCartPage },
  'empty-notification': { title: 'empty-notification.html', bodyClass: '', Component: EmptyNotificationPage },
  'empty-order-history': { title: 'empty-order-history.html', bodyClass: '', Component: EmptyOrderHistoryPage },
  'empty-search': { title: 'empty-search.html', bodyClass: '', Component: EmptySearchPage },
  'empty-wishlist': { title: 'empty-wishlist.html', bodyClass: '', Component: EmptyWishlistPage },
  'forgot-password': { title: 'forgot-password.html', bodyClass: 'auth-body', Component: ForgotPasswordPage },
  'help': { title: 'help.html', bodyClass: '', Component: HelpPage },
  'index': { title: 'index.html', bodyClass: 'auth-body', Component: Home },
  'landing': { title: 'landing.html', bodyClass: '', Component: LandingPage },
  'language': { title: 'language.html', bodyClass: '', Component: LanguagePage },
  'login': { title: 'login.html', bodyClass: 'auth-body', Component: LoginPage },
  'manage-address': { title: 'manage-address.html', bodyClass: '', Component: ManageAddressPage },
  'manage-delivery-address': { title: 'manage-delivery-address.html', bodyClass: '', Component: ManageDeliveryAddressPage },
  'manage-payment': { title: 'manage-payment.html', bodyClass: '', Component: ManagePaymentPage },
  'ne': { title: 'ne.html', bodyClass: '', Component: NePage },
  'new-address': { title: 'new-address.html', bodyClass: '', Component: NewAddressPage },
  'new-card': { title: 'new-card.html', bodyClass: '', Component: NewCardPage },
  'notification': { title: 'notification.html', bodyClass: '', Component: NotificationPage },
  'order-details': { title: 'order-details.html', bodyClass: '', Component: OrderDetailsPage },
  'order-history': { title: 'order-history.html', bodyClass: '', Component: OrderHistoryPage },
  'order-tracking': { title: 'order-tracking.html', bodyClass: '', Component: OrderTrackingPage },
  'other-setting': { title: 'other-setting.html', bodyClass: '', Component: OtherSettingPage },
  'otp': { title: 'otp.html', bodyClass: 'auth-body', Component: OtpPage },
  'page-listing': { title: 'page-listing.html', bodyClass: '', Component: PageListingPage },
  'payment': { title: 'payment.html', bodyClass: '', Component: PaymentPage },
  'product-details': { title: 'product-details.html', bodyClass: 'details-page', Component: ProductDetailsPage },
  'product2-details': { title: 'product2-details.html', bodyClass: 'details-page details-page2', Component: Product2DetailsPage },
  'profile-setting': { title: 'profile-setting.html', bodyClass: '', Component: ProfileSettingPage },
  'profile': { title: 'profile.html', bodyClass: '', Component: ProfilePage },
  'reset-password': { title: 'reset-password.html', bodyClass: 'auth-body', Component: ResetPasswordPage },
  'search': { title: 'search.html', bodyClass: '', Component: SearchPage },
  'setting': { title: 'setting.html', bodyClass: '', Component: SettingPage },
  'shipping-address': { title: 'shipping-address.html', bodyClass: '', Component: ShippingAddressPage },
  'shipping': { title: 'shipping.html', bodyClass: '', Component: ShippingPage },
  'shop': { title: 'shop.html', bodyClass: '', Component: ShopPage },
  'terms-conditions': { title: 'terms-conditions.html', bodyClass: '', Component: TermsConditionsPage },
  'voucher': { title: 'voucher.html', bodyClass: '', Component: VoucherPage },
  'wishlist': { title: 'wishlist.html', bodyClass: '', Component: WishlistPage },
}

export const defaultPageKey = 'index'
