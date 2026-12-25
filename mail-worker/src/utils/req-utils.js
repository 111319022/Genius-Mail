import { UAParser } from 'ua-parser-js';
const reqUtils = {
	getIp(c) {
		return  c.req.header('CF-Connecting-IP') ||
			c.req.header('X-Forwarded-For') ||
			'Unknown';
	},

	// 同一來源的 IP 前綴：IPv6 使用者通常握有整個 /64，只比對單一位址會被輕易繞過
	getIpv6Prefix(ip) {
		const groups = ip.split(':').slice(0, 4);
		return groups.length === 4 && groups.every(Boolean) ? groups.join(':') + ':' : null;
	},

	// 請求來源資訊，供追查用
	getSource(c) {
		const cf = c.req.raw?.cf || {};
		const country = cf.country || c.req.header('CF-IPCountry') || '';
		const network = [cf.asn ? `AS${cf.asn}` : '', cf.asOrganization].filter(Boolean).join(' ');
		return {
			ip: this.getIp(c),
			location: [country, cf.city].filter(Boolean).join(' '),
			network,
			userAgent: (c.req.header('user-agent') || '').slice(0, 200)
		};
	},

	getUserAgent(c) {
		const ua = c.req.header('user-agent') || '';

		const parser = new UAParser(ua);
		const { browser, device, os } = parser.getResult();

		let browserInfo = null;
		let osInfo = null;

		if (browser.name) {
			browserInfo = browser.name + ' ' + browser.version;
		}

		if (os.name) {
			osInfo = os.name + os.version;
		}

		let deviceInfo = 'Desktop';

		const hasVendor = !!device?.vendor;
		const hasModel = !!device?.model;

		if (hasVendor || hasModel) {
			const vendor = device.vendor || '';
			const model = device.model || '';
			const type = device.type || '';

			const namePart = [vendor, model].filter(Boolean).join(' ');
			const typePart = type ? ` (${type})` : '';
			deviceInfo = (namePart + typePart).trim();
		}

		return {browser: browserInfo || '', device: deviceInfo || '', os: osInfo || ''}
	}
}

export default reqUtils
