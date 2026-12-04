import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink, Plus, X } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { motion, AnimatePresence } from 'motion/react';
import Clock from '../Clock/Clock';
import { sanitizeHttpUrl } from '../../utils/backupSanitizer';

interface Link {
  id: string;
  title: string;
  url: string;
  description?: string;
}

interface Category {
  id: string;
  name: string;
  links: Link[];
}

const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'default',
    name: 'Home',
    links: [
      { id: 'h2', title: 'Facebook', url: 'https://facebook.com' },
      { id: 'h3', title: 'Instagram', url: 'https://instagram.com' },
      { id: 'h4', title: 'Threads', url: 'https://threads.net' },
      { id: 'h5', title: 'TikTok', url: 'https://tiktok.com' },
      { id: '1', title: 'Reddit', url: 'https://reddit.com' },
      { id: 'h11', title: 'X (Twitter)', url: 'https://x.com' },
      { id: 'h6', title: 'LinkedIn', url: 'https://linkedin.com' },
      { id: 'h7', title: 'Discord', url: 'https://discord.com' },
      { id: 'h8', title: 'Quora', url: 'https://quora.com' },
      { id: 'h9', title: 'Medium', url: 'https://medium.com' },
      { id: 'h10', title: 'Pinterest', url: 'https://pinterest.com' },
      { id: 'h_substack', title: 'Substack', url: 'https://substack.com' },
      { id: 'h14', title: 'Discovery', url: 'https://wisenavigation.dpdns.org/', description: 'Wise Navigation web portal and navigation services.' },
      { id: 'h15', title: 'PurestWay', url: 'https://purestway.substack.com/', description: 'PurestWay publication on Substack.' }
    ]
  },
  {
    id: 'my-folders',
    name: 'AI Apps',
    links: [
      { id: 'ai1', title: 'ChatGPT', url: 'https://chatgpt.com', description: 'AI chatbot developed by OpenAI.' },
      { id: 'ai2', title: 'Gemini', url: 'https://gemini.google.com', description: 'AI conversational assistant developed by Google.' },
      { id: 'ai3', title: 'Claude', url: 'https://claude.ai', description: 'Next-generation AI assistant developed by Anthropic.' },
      { id: 'ai4', title: 'Grok', url: 'https://grok.com', description: 'AI assistant developed by xAI.' },
      { id: 'ai5', title: 'Microsoft Copilot', url: 'https://copilot.microsoft.com', description: 'AI-powered chat assistant from Microsoft.' },
      { id: 'ai6', title: 'Meta AI', url: 'https://meta.ai', description: 'AI assistant built on Meta Llama.' },
      { id: 'ai7', title: 'Perplexity AI', url: 'https://perplexity.ai', description: 'AI-powered search engine and chatbot.' },
      { id: 'ai8', title: 'Zhipu AI', url: 'https://chat.z.ai/', description: 'Generative AI assistant by Zhipu AI.' },
      { id: 'ai9', title: 'DeepSeek', url: 'https://chat.deepseek.com', description: 'Advanced AI language model and assistant by DeepSeek.' },
      { id: 'ai10', title: 'Qwen AI', url: 'https://chat.qwenlm.ai', description: 'AI model series developed by Alibaba Cloud.' },
      { id: 'ai11', title: 'Midjourney', url: 'https://midjourney.com', description: 'Generative artificial intelligence program for image generation.' },
      { id: 'ai12', title: 'Leonardo AI', url: 'https://leonardo.ai', description: 'AI-driven creative suite for image generation.' },
      { id: 'ai13', title: 'Suno', url: 'https://suno.com', description: 'Generative AI music and speech creation platform.' },
      { id: 'ai14', title: 'Murf AI', url: 'https://murf.ai', description: 'Versatile AI voice generator and text-to-speech platform.' },
      { id: 'ai15', title: 'HeyGen', url: 'https://heygen.com', description: 'AI video generation platform for creating avatars.' },
      { id: 'ai16', title: 'Pictory', url: 'https://pictory.ai', description: 'AI video generator for content creators.' },
      { id: 'ai17', title: 'DeepL Write', url: 'https://www.deepl.com/write', description: 'AI writing assistant for grammar and style.' },
      { id: 'ai18', title: 'Jasper', url: 'https://jasper.ai', description: 'AI copilot for enterprise marketing and content writing.' },
      { id: 'ai19', title: 'Canva', url: 'https://canva.com', description: 'Graphic design platform with integrated AI tools.' },
      { id: 'ai20', title: 'Fotor', url: 'https://www.fotor.com', description: 'Online photo editor and AI-powered graphic designer.' }
    ]
  },
  {
    id: 'google-apps',
    name: 'Google',
    links: [
      { id: 'g1', title: 'Account', url: 'https://myaccount.google.com', description: 'Manage your Google Account info, privacy, and security.' },
      { id: 'g2', title: 'Search', url: 'https://www.google.com', description: 'Google web search engine to find information online.' },
      { id: 'g3', title: 'Maps', url: 'https://maps.google.com', description: 'Web mapping platform and consumer service by Google.' },
      { id: 'g4', title: 'YouTube', url: 'https://youtube.com', description: 'Online video sharing and social media platform.' },
      { id: 'g5', title: 'Play', url: 'https://play.google.com', description: 'Digital content and app store.' },
      { id: 'g6', title: 'News', url: 'https://news.google.com', description: "Personalized news aggregator that organizes and highlights what's happening." },
      { id: 'g7', title: 'Gmail', url: 'https://gmail.com', description: 'Email service developed by Google with ample storage.' },
      { id: 'g8', title: 'Contacts', url: 'https://contacts.google.com', description: "Google's contact management tool to keep your address book organized." },
      { id: 'g9', title: 'Drive', url: 'https://drive.google.com', description: 'File storage and synchronization service developed by Google.' },
      { id: 'g10', title: 'Calendar', url: 'https://calendar.google.com', description: 'Time-management and scheduling calendar service.' },
      { id: 'g11', title: 'Translate', url: 'https://translate.google.com', description: 'Free neural machine translation service developed by Google.' },
      { id: 'g12', title: 'Photos', url: 'https://photos.google.com', description: 'Photo sharing and storage service developed by Google.' },
      { id: 'g13', title: 'Docs', url: 'https://docs.google.com', description: 'Online word processor that lets you create and format documents.' },
      { id: 'g30', title: 'Sheets', url: 'https://docs.google.com/spreadsheets', description: 'Web-based spreadsheet application.' },
      { id: 'g31', title: 'Slides', url: 'https://docs.google.com/presentation', description: 'Web-based presentation application.' },
      { id: 'g32', title: 'Classroom', url: 'https://classroom.google.com', description: 'Blended learning platform for schools.' },
      { id: 'g14', title: 'Blogger', url: 'https://blogger.com', description: 'American online content management system for blog publishing.' },
      { id: 'g15', title: 'Duo', url: 'https://duo.google.com', description: 'High-quality video and audio calling app by Google.' },
      { id: 'g16', title: 'Chat', url: 'https://chat.google.com', description: "Google's messaging platform for chats and conversations." },
      { id: 'g17', title: 'Keep', url: 'https://keep.google.com', description: 'Note-taking service developed by Google.' },
      { id: 'g19', title: 'Earth', url: 'https://earth.google.com', description: 'Geographic information program that presents a 3D representation of Earth.' },
      { id: 'g20', title: 'Saved', url: 'https://www.google.com/save', description: "Google's bookmarking tool to save and organize links, images, and places." },
      { id: 'g21', title: 'TV', url: 'https://tv.google', description: 'Content streaming hub and guide.' },
      { id: 'g22', title: 'Podcasts', url: 'https://podcasts.google.com', description: 'Podcast streaming (transitioned to YouTube Music).' },
      { id: 'g23', title: 'Finance', url: 'https://www.google.com/finance', description: 'Financial tracking.' },
      { id: 'g24', title: 'Books', url: 'https://books.google.com', description: 'Book search and previewing tool.' },
      { id: 'g25', title: 'Scholar', url: 'https://scholar.google.com', description: 'Search engine for academic literature.' },
      { id: 'g26', title: 'Pay', url: 'https://pay.google.com', description: 'Digital wallet and payment platform.' },
      { id: 'g28', title: 'Ads', url: 'https://ads.google.com', description: 'Pay-per-click advertising platform.' },
      { id: 'g29', title: 'AdSense', url: 'https://adsense.google.com', description: 'Ad placement program for publishers.' },
      { id: 'g33', title: 'Voice', url: 'https://voice.google.com', description: 'Telephone service that provides call forwarding and voicemail services.' },
      { id: 'g34', title: 'Meet', url: 'https://meet.google.com', description: 'Video-communication service developed by Google.' },
      { id: 'g35', title: 'Analytics', url: 'https://analytics.google.com', description: 'Web analytics service offered by Google.' },
      { id: 'g36', title: 'Tasks', url: 'https://tasks.google.com', description: 'Task management service developed by Google.' },
      { id: 'g37', title: 'YouTube Music', url: 'https://music.youtube.com', description: 'Online music streaming service developed by YouTube.' },
      { id: 'g38', title: 'Shopping', url: 'https://shopping.google.com', description: 'Google Shopping service to search and compare products.' },
      { id: 'g39', title: 'Travel', url: 'https://www.google.com/travel', description: 'Trip planning tool and travel guides.' },
      { id: 'g40', title: 'One', url: 'https://one.google.com', description: 'Expanded cloud storage and member benefits.' },
      { id: 'g42', title: 'Store', url: 'https://store.google.com', description: 'Official store for Google hardware products and accessories.' },
      { id: 'g43', title: 'Business Profile Manager', url: 'https://business.google.com', description: 'Manage how your business info appears on Google Search and Maps.' }
    ]
  },
  {
    id: 'ms-office',
    name: 'Microsoft',
    links: [
      { id: 'm1', title: 'Word', url: 'https://www.office.com/launch/word', description: 'Web-based word processor for creating and editing documents.' },
      { id: 'm2', title: 'Excel', url: 'https://www.office.com/launch/excel', description: 'Web-based spreadsheet application for data analysis and charting.' },
      { id: 'm4', title: 'OneNote', url: 'https://www.office.com/launch/onenote', description: 'Digital note-taking and organization tool.' },
      { id: 'm3', title: 'PowerPoint', url: 'https://www.office.com/launch/powerpoint', description: 'Web application to design and present slide shows.' },
      { id: 'm5', title: 'Outlook', url: 'https://outlook.live.com/', description: 'Webmail client for managing emails and calendars.' },
      { id: 'm6', title: 'OneDrive', url: 'https://onedrive.live.com/', description: 'Cloud storage service for saving and sharing files.' },
      { id: 'm7', title: 'Sway', url: 'https://sway.office.com/', description: 'A presentation web application to create and share interactive reports and stories.' },
      { id: 'm8', title: 'Forms', url: 'https://forms.office.com/', description: 'An online survey, quiz, and poll creator.' },
      { id: 'm9', title: 'Loop', url: 'https://loop.microsoft.com/', description: 'A collaborative canvas app where teams can think, plan, and create together.' },
      { id: 'm10', title: 'Lists', url: 'https://lists.live.com/', description: 'A web application to track information, organize work, and manage workflows.' },
      { id: 'm11', title: 'Clipchamp', url: 'https://app.clipchamp.com/', description: 'A web-based video editing tool integrated with the platform.' }
    ]
  },
  {
    id: 'tech',
    name: 'Technology',
    links: [
      { id: 'tech1', title: 'Apple', url: 'https://www.apple.com', description: 'Innovative technology products including iPhone, iPad, Mac, and Apple Watch.' },
      { id: 'tech2', title: 'Microsoft', url: 'https://www.microsoft.com', description: 'Devices, software, Windows, cloud solutions, and productivity tools.' },
      { id: 'tech3', title: 'Google', url: 'https://www.google.com', description: 'Search engine, Android, Pixel hardware, cloud computing, and AI services.' },
      { id: 'tech4', title: 'Samsung', url: 'https://www.samsung.com', description: 'Galaxy smartphones, tablets, home appliances, displays, and electronics.' },
      { id: 'tech5', title: 'Lenovo', url: 'https://www.lenovo.com', description: 'ThinkPad laptops, PCs, tablets, data center solutions, and accessories.' },
      { id: 'tech6', title: 'Dell Technologies', url: 'https://www.dell.com', description: 'Laptops, workstations, desktop computers, servers, and enterprise solutions.' },
      { id: 'tech8', title: 'Intel', url: 'https://www.intel.com', description: 'Processors, microchips, data center computing, and semiconductor innovations.' },
      { id: 'tech7', title: 'HP', url: 'https://www.hp.com', description: 'Laptops, desktops, printers, monitors, and business computing solutions.' },
      { id: 'tech9', title: 'NVIDIA', url: 'https://www.nvidia.com', description: 'Pioneering GPU computing, artificial intelligence, gaming, and robotics.' },
      { id: 'tech10', title: 'AMD', url: 'https://www.amd.com', description: 'Ryzen and EPYC processors, Radeon graphics, and computing technology.' },
      { id: 'tech11', title: 'Sony', url: 'https://www.sony.com', description: 'Audio, cameras, PlayStation gaming, TVs, and entertainment electronics.' },
      { id: 'tech12', title: 'LG', url: 'https://www.lg.com', description: 'OLED TVs, home appliances, monitors, and audio electronics.' },
      { id: 'tech13', title: 'ASUS', url: 'https://www.asus.com', description: 'ROG gaming hardware, ZenBook laptops, motherboards, and PC components.' },
      { id: 'tech14', title: 'Acer', url: 'https://www.acer.com', description: 'Laptops, Predator gaming computers, monitors, and projectors.' },
      { id: 'tech15', title: 'Xiaomi', url: 'https://www.mi.com', description: 'Smartphones, smart home IoT ecosystem products, and consumer electronics.' },
      { id: 'tech16', title: 'Huawei', url: 'https://www.huawei.com', description: 'Smart devices, smartphones, telecom infrastructure, and cloud solutions.' },
      { id: 'tech17', title: 'OnePlus', url: 'https://www.oneplus.com', description: 'High-performance flagship smartphones, earbuds, and wearables.' },
      { id: 'tech18', title: 'Motorola', url: 'https://www.motorola.com', description: 'Razr flip phones, Edge series smartphones, and mobile technology.' },
      { id: 'tech19', title: 'TCL', url: 'https://www.tcl.com', description: 'Smart televisions, mobile devices, audio gear, and home appliances.' },
      { id: 'tech20', title: 'Panasonic', url: 'https://www.panasonic.com', description: 'Consumer electronics, Lumix cameras, home appliances, and automotive tech.' },
      { id: 'tech21', title: 'Adobe', url: 'https://www.adobe.com', description: 'Creative Cloud applications including Photoshop, Illustrator, Premiere, and Acrobat.' },
      { id: 'tech22', title: 'Oracle', url: 'https://www.oracle.com', description: 'Cloud infrastructure, enterprise database software, and ERP business systems.' },
      { id: 'tech23', title: 'IBM', url: 'https://www.ibm.com', description: 'Enterprise hybrid cloud, quantum computing, artificial intelligence, and IT services.' },
      { id: 'tech24', title: 'Salesforce', url: 'https://www.salesforce.com', description: 'Cloud-based customer relationship management (CRM) and enterprise software.' },
      { id: 'tech25', title: 'SAP', url: 'https://www.sap.com', description: 'Market leader in enterprise application software, ERP, and business networks.' },
      { id: 'tech26', title: 'Cisco', url: 'https://www.cisco.com', description: 'Networking hardware, cybersecurity, cloud software, and telecommunications.' },
      { id: 'tech27', title: 'VMware', url: 'https://www.vmware.com', description: 'Cloud infrastructure, virtualization technology, and digital workspace solutions.' }
    ]
  },
  {
    id: 'music',
    name: 'Music',
    links: [
      { id: 'mu1', title: 'Spotify', url: 'https://open.spotify.com', description: 'Music and podcast streaming service with millions of songs and podcasts.' },
      { id: 'mu2', title: 'Apple Music', url: 'https://music.apple.com', description: 'Streaming service with over 100 million songs, curated playlists, and spatial audio.' },
      { id: 'mu3', title: 'Amazon Music', url: 'https://music.amazon.com', description: 'Stream millions of songs and top podcasts with Amazon Music.' },
      { id: 'mu4', title: 'Tidal', url: 'https://listen.tidal.com', description: 'High-fidelity music and video streaming service with HiRes FLAC sound quality.' },
      { id: 'mu5', title: 'Deezer', url: 'https://www.deezer.com', description: 'Music streaming platform offering personalized recommendations and Flow playlist.' },
      { id: 'mu6', title: 'YouTube Music', url: 'https://music.youtube.com', description: 'Music streaming service developed by YouTube featuring official albums and live performances.' },
      { id: 'mu7', title: 'Line Music', url: 'https://music.line.me', description: 'On-demand music streaming service by LINE with trending tracks and MV streaming.' },
      { id: 'mu8', title: 'Pandora', url: 'https://www.pandora.com', description: 'Music and podcast discovery platform powered by the Music Genome Project.' },
      { id: 'mu9', title: 'YouTube', url: 'https://www.youtube.com', description: 'Global video sharing platform for music videos, covers, live concerts, and creators.' },
      { id: 'mu10', title: 'SoundCloud', url: 'https://soundcloud.com', description: 'Artist-first audio platform for discovering, streaming, and sharing music and podcasts.' },
      { id: 'mu11', title: 'Qobuz', url: 'https://www.qobuz.com', description: 'High-resolution music streaming and lossless downloading service for audiophiles.' },
      { id: 'mu12', title: 'Audible', url: 'https://www.audible.com', description: 'Audiobook and podcast platform by Amazon offering premier spoken-word entertainment.' },
      { id: 'mu13', title: 'Dailymotion', url: 'https://www.dailymotion.com', description: 'Video streaming and discovery platform for music videos, news, and entertainment.' },
      { id: 'mu14', title: 'Veoh', url: 'https://www.veoh.com', description: 'Internet television and video service for watching movies, shows, and user videos.' },
      { id: 'mu15', title: 'Vimeo', url: 'https://vimeo.com', description: 'High-quality video hosting, creative sharing, and live streaming platform.' },
      { id: 'mu16', title: 'Beatport', url: 'https://www.beatport.com', description: 'The world\'s leading electronic music store and streaming service for DJs and producers.' },
      { id: 'mu17', title: 'Soundtify', url: 'https://soundtify.dpdns.org/', description: 'Music streaming and audio sharing platform.' },
      { id: 'mu18', title: 'AlphaWibes', url: 'https://alphawibes.com/', description: 'Music studio producing acoustic, relaxation, vocal, and themed audio tracks.' }
    ]
  },
  {
    id: 'finance',
    name: 'Finance',
    links: [
      { id: 'fin1', title: 'Vanguard', url: 'https://investor.vanguard.com', description: 'Investment management company offering index funds, ETFs, and retirement accounts.' },
      { id: 'fin2', title: 'Goldman Sachs', url: 'https://www.goldmansachs.com', description: 'Global investment banking, securities, and investment management firm.' },
      { id: 'fin5', title: 'UBS', url: 'https://www.ubs.com', description: 'Global financial services firm offering wealth management and investment banking.' },
      { id: 'fin3', title: 'BlackRock', url: 'https://www.blackrock.com', description: 'Global asset manager and provider of iShares ETFs and Aladdin risk analytics.' },
      { id: 'fin4', title: 'Fidelity', url: 'https://www.fidelity.com', description: 'Brokerage, mutual funds, retirement planning, and wealth management services.' },
      { id: 'fin7', title: 'Charles Schwab', url: 'https://www.schwab.com', description: 'Full-service brokerage, banking, and wealth management platform.' },
      { id: 'fin9', title: 'PIMCO', url: 'https://www.pimco.com', description: 'Global investment management firm specializing in fixed income.' },
      { id: 'fin8', title: 'Morgan Stanley', url: 'https://www.morganstanley.com', description: 'Global investment banking, wealth management, and institutional securities.' },
      { id: 'fin10', title: 'J.P. Morgan', url: 'https://www.jpmorgan.com', description: 'Global financial services, investment banking, and asset management.' },
      { id: 'fin11', title: 'TD Bank', url: 'https://www.td.com', description: 'Personal, small business, and commercial banking services.' },
      { id: 'fin12', title: 'E*TRADE', url: 'https://www.etrade.com', description: 'Online brokerage and trading platform for stocks, ETFs, and options.' },
      { id: 'fin13', title: 'Chase', url: 'https://www.chase.com', description: 'Consumer and commercial banking, credit cards, mortgages, and auto loans.' },
      { id: 'fin14', title: 'Capital One', url: 'https://www.capitalone.com', description: 'Credit cards, checking and savings accounts, and auto finance.' },
      { id: 'fin15', title: 'Citibank', url: 'https://www.citi.com', description: 'Global consumer and corporate banking, credit cards, and wealth services.' },
      { id: 'fin42', title: 'Santander Bank', url: 'https://www.santanderbank.com', description: 'Retail and commercial banking, checking, savings, and loans.' },
      { id: 'fin16', title: 'Wells Fargo', url: 'https://www.wellsfargo.com', description: 'Banking, mortgage, investing, credit card, and personal loan services.' },
      { id: 'fin17', title: 'U.S. Bank', url: 'https://www.usbank.com', description: 'Personal, business, and corporate banking and payment solutions.' },
      { id: 'fin18', title: 'PNC Bank', url: 'https://www.pnc.com', description: 'Personal banking, wealth management, and institutional financial services.' },
      { id: 'fin19', title: 'Citizens Bank', url: 'https://www.citizensbank.com', description: 'Consumer and commercial banking, lending, and wealth management.' },
      { id: 'fin20', title: 'M&T Bank', url: 'https://www.mtb.com', description: 'Personal and business banking, loans, and wealth advisory services.' },
      { id: 'fin21', title: 'Chime', url: 'https://www.chime.com', description: 'Mobile-first banking app with fee-free checking and high-yield savings.' },
      { id: 'fin22', title: 'Ally Bank', url: 'https://www.ally.com', description: 'Online bank offering savings accounts, CDs, auto financing, and investing.' },
      { id: 'fin24', title: 'ING', url: 'https://www.ing.com', description: 'Multinational banking and financial services corporation.' },
      { id: 'fin23', title: 'Revolut', url: 'https://www.revolut.com', description: 'Global financial superapp for multi-currency accounts, cards, and transfers.' },
      { id: 'fin26', title: 'Klarna', url: 'https://www.klarna.com', description: 'Flexible payment and buy-now-pay-later shopping platform.' },
      { id: 'fin27', title: 'Starling Bank', url: 'https://www.starlingbank.com', description: 'UK digital challenger bank for personal, joint, and business accounts.' },
      { id: 'fin28', title: 'Venmo', url: 'https://venmo.com', description: 'Mobile payment service for fast peer-to-peer money transfers.' },
      { id: 'fin29', title: 'Zelle', url: 'https://www.zellepay.com', description: 'US digital payments network for direct bank-to-bank transfers.' },
      { id: 'fin30', title: 'Cash App', url: 'https://cash.app', description: 'Mobile payment app for sending money, banking, stocks, and Bitcoin.' },
      { id: 'fin31', title: 'Remitly', url: 'https://www.remitly.com', description: 'International money transfer and remittance service.' },
      { id: 'fin33', title: 'Kraken', url: 'https://www.kraken.com', description: 'Cryptocurrency exchange for spot, margin, and institutional trading.' },
      { id: 'fin32', title: 'Binance', url: 'https://www.binance.com', description: 'Global cryptocurrency exchange and digital asset ecosystem.' },
      { id: 'fin37', title: 'OKX', url: 'https://www.okx.com', description: 'Cryptocurrency exchange and Web3 wallet platform.' },
      { id: 'fin35', title: 'Gemini', url: 'https://www.gemini.com', description: 'Regulated cryptocurrency exchange and custodian.' },
      { id: 'fin36', title: 'ZuluTrade', url: 'https://www.zulutrade.com', description: 'Social and copy trading platform for forex, stocks, and crypto.' },
      { id: 'fin34', title: 'Crypto.com', url: 'https://crypto.com', description: 'Cryptocurrency exchange, wallet, and Visa card platform.' },
      { id: 'fin38', title: 'OpenSea', url: 'https://opensea.io', description: 'Web3 marketplace for NFTs and digital collectibles.' },
      { id: 'fin39', title: 'Rarible', url: 'https://rarible.com', description: 'Multi-chain NFT marketplace for creators and collectors.' },
      { id: 'fin40', title: 'DeFiLlama', url: 'https://defillama.com', description: 'DeFi TVL aggregator and decentralized finance analytics dashboard.' },
      { id: 'fin41', title: 'Dexscreener', url: 'https://dexscreener.com', description: 'Real-time DEX token charts, prices, and on-chain analytics.' }
    ]
  },
  {
    id: 'travel',
    name: 'Travel',
    links: [
      { id: 'tr1', title: 'Expedia', url: 'https://www.expedia.com', description: 'Book flights, hotels, vacation packages, car rentals, and cruises.' },
      { id: 'tr2', title: 'Trip.com', url: 'https://www.trip.com', description: 'Global travel service provider for cheap flights, hotels, and train tickets.' },
      { id: 'tr3', title: 'Booking.com', url: 'https://www.booking.com', description: 'Explore hotel deals, private villas, flights, and car rentals worldwide.' },
      { id: 'tr4', title: 'Agoda', url: 'https://www.agoda.com', description: 'Discount hotel bookings, flight tickets, and vacation rentals worldwide.' },
      { id: 'tr5', title: 'Priceline', url: 'https://www.priceline.com', description: 'Deep discounts on hotels, flights, and rental cars with Express Deals.' },
      { id: 'tr6', title: 'Hotels.com', url: 'https://www.hotels.com', description: 'Compare hotel rates, book accommodations, and earn OneKeyCash.' },
      { id: 'tr7', title: 'KAYAK', url: 'https://www.kayak.com', description: 'Search and compare prices across hundreds of travel sites at once.' },
      { id: 'tr8', title: 'Travelocity', url: 'https://www.travelocity.com', description: 'Wander wisely with deals on flights, hotels, car rentals, and packages.' },
      { id: 'tr9', title: 'Orbitz', url: 'https://www.orbitz.com', description: 'Plan your trip with rewards on flights, hotel bookings, and vacation rentals.' },
      { id: 'tr10', title: 'Hotwire', url: 'https://www.hotwire.com', description: 'Last-minute travel deals on top hotels, flights, and car rentals.' },
      { id: 'tr11', title: 'Traveloka', url: 'https://www.traveloka.com', description: "Southeast Asia's leading lifestyle superapp for travel and attractions." },
      { id: 'tr12', title: 'MakeMyTrip', url: 'https://www.makemytrip.com', description: "India's leading travel portal for flights, hotels, buses, and holidays." },
      { id: 'tr13', title: 'EaseMyTrip', url: 'https://www.easemytrip.com', description: 'Book domestic and international flights with zero convenience fees.' },
      { id: 'tr14', title: 'Cleartrip', url: 'https://www.cleartrip.com', description: 'Simple, fast, and seamless booking for flights, hotels, and holidays.' },
      { id: 'tr15', title: 'Airbnb', url: 'https://www.airbnb.com', description: 'Find vacation home rentals, cabins, beach houses, and unique stays.' },
      { id: 'tr16', title: 'Vrbo', url: 'https://www.vrbo.com', description: 'Discover whole homes, beach condos, cabins, and lakefront retreats.' },
      { id: 'tr17', title: 'Hostelworld', url: 'https://www.hostelworld.com', description: 'Budget hostel accommodations and social travel community worldwide.' },
      { id: 'tr18', title: 'Trivago', url: 'https://www.trivago.com', description: 'Compare hotel prices from top booking sites to find the best deal.' },
      { id: 'tr20', title: 'Google Flights', url: 'https://www.google.com/travel/flights', description: 'Find cheap flight deals, price tracking, and explore destinations.' },
      { id: 'tr21', title: 'Skyscanner', url: 'https://www.skyscanner.com', description: 'Compare cheap flights, hotel rooms, and car hire options globally.' },
      { id: 'tr22', title: 'Momondo', url: 'https://www.momondo.com', description: 'Free global travel search comparing billions of flights, hotels, and cars.' },
      { id: 'tr23', title: 'Kiwi.com', url: 'https://www.kiwi.com', description: 'Unique virtual interlining technology to find hidden cheap flight routes.' },
      { id: 'tr24', title: 'CheapOair', url: 'https://www.cheapoair.com', description: 'Discount airline tickets, cheap flights, vacation packages, and hotels.' },
      { id: 'tr25', title: 'Hopper', url: 'https://hopper.com', description: 'Predict flight and hotel prices with smart price-freeze algorithms.' },
      { id: 'tr26', title: 'Rentalcars.com', url: 'https://www.rentalcars.com', description: 'Compare rental car deals across thousands of locations worldwide.' },
      { id: 'tr27', title: 'Turo', url: 'https://turo.com', description: "The world's largest peer-to-peer car sharing marketplace." },
      { id: 'tr28', title: 'Discover Cars', url: 'https://www.discovercars.com', description: 'Award-winning car rental comparison and reservation service.' },
      { id: 'tr29', title: 'GetYourGuide', url: 'https://www.getyourguide.com', description: 'Book unforgettable travel experiences, tours, and attraction tickets.' },
      { id: 'tr30', title: 'Viator', url: 'https://www.viator.com', description: 'Explore thousands of tours, day trips, and activities worldwide.' },
      { id: 'tr31', title: 'Tiqets', url: 'https://www.tiqets.com', description: 'Instant mobile tickets for top museums, cultural sights, and attractions.' }
    ]
  },
  {
    id: 'shopping',
    name: 'Shopping',
    links: [
      { id: 's1', title: 'Amazon', url: 'https://www.amazon.com', description: 'Online shopping for electronics, apparel, computers, books, and more.' },
      { id: 's2', title: 'Bjs', url: 'https://www.bjs.com', description: 'Warehouse club offering groceries, electronics, and home essentials.' },
      { id: 's3', title: 'Walmart', url: 'https://www.walmart.com', description: 'Department store for everyday low prices on groceries and goods.' },
      { id: 's4', title: 'Target', url: 'https://www.target.com', description: 'Retail store for trendy clothing, home essentials, and electronics.' },
      { id: 's5', title: 'Costco', url: 'https://www.costco.com', description: 'Wholesale warehouse offering bulk goods, electronics, and groceries.' },
      { id: 's6', title: "Macy's", url: 'https://www.macys.com', description: 'Department store featuring fashion, cosmetics, and home decor.' },
      { id: 's7', title: 'Walgreens', url: 'https://www.walgreens.com', description: 'Pharmacy, health and wellness products, and photo services.' },
      { id: 's8', title: 'CVS', url: 'https://www.cvs.com', description: 'Pharmacy store for prescriptions, health products, and convenience items.' },
      { id: 's9', title: "Sam's Club", url: 'https://www.samsclub.com', description: 'Membership warehouse club with bulk savings and exclusive deals.' },
      { id: 's10', title: "Kohl's", url: 'https://www.kohls.com', description: 'Department store for clothing, shoes, bedding, and home goods.' },
      { id: 's11', title: 'JCPenney', url: 'https://www.jcpenney.com', description: 'Apparel, footwear, jewelry, beauty, and home furnishings.' },
      { id: 's12', title: 'eBay', url: 'https://www.ebay.com', description: 'Online marketplace for buying and selling new and vintage items.' },
      { id: 's13', title: 'Nordstrom', url: 'https://www.nordstrom.com', description: 'Luxury department store for designer fashion, shoes, and beauty.' },
      { id: 's14', title: 'Saks Fifth Avenue', url: 'https://www.saksfifthavenue.com', description: 'Premier luxury shopping destination for designer apparel and accessories.' },
      { id: 's15', title: 'Neiman Marcus', url: 'https://www.neimanmarcus.com', description: 'Luxury specialty retailer offering high-end fashion and beauty.' },
      { id: 's16', title: 'Nordstrom Rack', url: 'https://www.nordstromrack.com', description: 'Discount destination for top brands, designer apparel, and shoes.' },
      { id: 's17', title: 'Gap', url: 'https://www.gap.com', description: 'Casual clothing and classic American style essentials.' },
      { id: 's18', title: 'Old Navy', url: 'https://oldnavy.gap.com', description: 'Affordable fashion, activewear, and everyday essentials.' },
      { id: 's19', title: 'Banana Republic', url: 'https://bananarepublic.gap.com', description: 'Contemporary apparel and sophisticated wardrobe staples.' },
      { id: 's20', title: 'J.Crew', url: 'https://www.jcrew.com', description: 'Classic and modern styles, cashmere, denim, and workwear.' },
      { id: 's21', title: 'Abercrombie & Fitch', url: 'https://www.abercrombie.com', description: 'Casual luxury apparel, denim, and trendy lifestyle fashion.' },
      { id: 's22', title: 'Uniqlo', url: 'https://www.uniqlo.com', description: 'Innovative LifeWear designed for simple, high-quality daily wear.' },
      { id: 's23', title: 'Home Depot', url: 'https://www.homedepot.com', description: 'Home improvement supplies, tools, appliances, and building materials.' },
      { id: 's24', title: "Lowe's", url: 'https://www.lowes.com', description: 'Home improvement, appliances, hardware, and DIY project supplies.' },
      { id: 's25', title: 'Wayfair', url: 'https://www.wayfair.com', description: 'Online furniture store and home decor for every room and budget.' },
      { id: 's26', title: 'IKEA', url: 'https://www.ikea.com', description: 'Affordable Scandinavian furniture, smart home, and decor items.' },
      { id: 's27', title: 'Crate & Barrel', url: 'https://www.crateandbarrel.com', description: 'Modern furniture, kitchenware, and contemporary home accessories.' },
      { id: 's28', title: 'Best Buy', url: 'https://www.bestbuy.com', description: 'Consumer electronics, computers, appliances, and tech support.' },
      { id: 's29', title: 'Etsy', url: 'https://www.etsy.com', description: 'Global marketplace for unique, handcrafted, and vintage items.' },
      { id: 's30', title: 'Temu', url: 'https://www.temu.com', description: 'Online marketplace with competitive prices across endless categories.' },
      { id: 's31', title: 'AliExpress', url: 'https://www.aliexpress.com', description: 'Global online retail marketplace with direct-from-manufacturer deals.' },
      { id: 's32', title: 'SHEIN', url: 'https://www.shein.com', description: 'Global fashion and lifestyle e-retailer offering trendy styles.' },
      { id: 's33', title: 'Poshmark', url: 'https://poshmark.com', description: 'Social marketplace for buying and selling fashion, luxury, and home.' }
    ]
  },
  {
    id: 'tools',
    name: 'Tools',
    links: [
      { id: 't1', title: 'Crikk TTS', url: 'https://crikk.com/text-to-speech/', description: 'Free Text to Speech tool with realistic voices.' },
      { id: 't2', title: 'TinyWow', url: 'https://tinywow.com/', description: 'Free online PDF, video, image & other tools.' },
      { id: 't3', title: 'Clideo', url: 'https://clideo.com/', description: 'All-in-one online video tools to create, edit, compress, and resize.' },
      { id: 't4', title: 'RecordCast', url: 'https://www.recordcast.com/', description: 'Free online screen recorder and video editor.' },
      { id: 't5', title: 'Apowersoft Audio Recorder', url: 'https://www.apowersoft.com/free-audio-recorder-online', description: 'Free online audio recorder for microphone and computer system audio.' }
    ]
  }
];

const LINKS_T: Record<string, Record<string, string>> = {
  English: {
    addBookmark: 'Add Bookmark',
    saveTo: 'Save to',
    titleLabel: 'Title',
    urlLabel: 'URL',
    placeholderTitle: 'e.g. Work Dashboard',
    placeholderUrl: 'e.g. app.work.com',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    newCategory: 'New Category',
    createCategoryDesc: 'Create a new category',
    categoryName: 'Category Name',
    placeholderCategory: 'e.g. Shopping',
    create: 'Create',
    editCategoryTitle: 'Edit Category',
    editCategoryDesc: 'Rename or delete this category',
    editBookmarkTitle: 'Edit Bookmark',
    deleteCategoryTitle: 'Delete Category',
    deleteCategoryMsg: 'Are you sure you want to delete this category and all its links? This action cannot be undone.',
    deleteBookmarkTitle: 'Delete Bookmark',
    deleteBookmarkMsg: 'Are you sure you want to delete this bookmark?',
  },
  Korean: {
    addBookmark: '북마크 추가',
    saveTo: '다음 폴더에 저장: ',
    titleLabel: '이름',
    urlLabel: 'URL 주소',
    placeholderTitle: '예: 회사 대시보드',
    placeholderUrl: '예: app.work.com',
    cancel: '취소',
    save: '저장',
    delete: '삭제',
    newCategory: '새 카테고리',
    createCategoryDesc: '새로운 카테고리를 생성합니다',
    categoryName: '카테고리 이름',
    placeholderCategory: '예: 쇼핑',
    create: '생성',
    editCategoryTitle: '카테고리 편집',
    editCategoryDesc: '카테고리 이름 변경 또는 삭제',
    editBookmarkTitle: '북마크 편집',
    deleteCategoryTitle: '카테고리 삭제',
    deleteCategoryMsg: '이 카테고리와 모든 링크를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    deleteBookmarkTitle: '북마크 삭제',
    deleteBookmarkMsg: '이 북마크를 삭제하시겠습니까?',
  },
  Spanish: {
    addBookmark: 'Añadir marcador',
    saveTo: 'Guardar en',
    titleLabel: 'Título',
    urlLabel: 'URL',
    placeholderTitle: 'p. ej. Panel de trabajo',
    placeholderUrl: 'p. ej. app.trabajo.com',
    cancel: 'Cancelar',
    save: 'Guardar',
    delete: 'Eliminar',
    newCategory: 'Nueva categoría',
    createCategoryDesc: 'Crear una nueva categoría',
    categoryName: 'Nombre de categoría',
    placeholderCategory: 'p. ej. Compras',
    create: 'Crear',
    editCategoryTitle: 'Editar categoría',
    editCategoryDesc: 'Renombrar o eliminar esta categoría',
    editBookmarkTitle: 'Editar marcador',
    deleteCategoryTitle: 'Eliminar categoría',
    deleteCategoryMsg: '¿Estás seguro de que deseas eliminar esta categoría y todos sus enlaces? Esta acción no se puede deshacer.',
    deleteBookmarkTitle: 'Eliminar marcador',
    deleteBookmarkMsg: '¿Estás seguro de que deseas eliminar este marcador?',
  },
  French: {
    addBookmark: 'Ajouter un favori',
    saveTo: 'Enregistrer dans',
    titleLabel: 'Titre',
    urlLabel: 'URL',
    placeholderTitle: 'ex. Tableau de bord',
    placeholderUrl: 'ex. app.travail.com',
    cancel: 'Annuler',
    save: 'Enregistrer',
    delete: 'Supprimer',
    newCategory: 'Nouvelle catégorie',
    createCategoryDesc: 'Créer une nouvelle catégorie',
    categoryName: 'Nom de la catégorie',
    placeholderCategory: 'ex. Achats',
    create: 'Créer',
    editCategoryTitle: 'Modifier la catégorie',
    editCategoryDesc: 'Renommer ou supprimer cette catégorie',
    editBookmarkTitle: 'Modifier le favori',
    deleteCategoryTitle: 'Supprimer la catégorie',
    deleteCategoryMsg: 'Êtes-vous sûr de vouloir supprimer cette catégorie et tous ses liens ? Cette action est irréversible.',
    deleteBookmarkTitle: 'Supprimer le favori',
    deleteBookmarkMsg: 'Êtes-vous sûr de vouloir supprimer ce favori ?',
  },
  German: {
    addBookmark: 'Lesezeichen hinzufügen',
    saveTo: 'Speichern unter',
    titleLabel: 'Titel',
    urlLabel: 'URL',
    placeholderTitle: 'z. B. Arbeits-Dashboard',
    placeholderUrl: 'z. B. app.arbeit.com',
    cancel: 'Abbrechen',
    save: 'Speichern',
    delete: 'Löschen',
    newCategory: 'Neue Kategorie',
    createCategoryDesc: 'Eine neue Kategorie erstellen',
    categoryName: 'Kategorie-Name',
    placeholderCategory: 'z. B. Einkaufen',
    create: 'Erstellen',
    editCategoryTitle: 'Kategorie bearbeiten',
    editCategoryDesc: 'Kategorie umbenennen oder löschen',
    editBookmarkTitle: 'Lesezeichen bearbeiten',
    deleteCategoryTitle: 'Kategorie löschen',
    deleteCategoryMsg: 'Sind Sie sicher, dass Sie diese Kategorie und alle ihre Links löschen möchten? Dies kann nicht rückgängig gemacht werden.',
    deleteBookmarkTitle: 'Lesezeichen löschen',
    deleteBookmarkMsg: 'Sind Sie sicher, dass Sie dieses Lesezeichen löschen möchten?',
  },
  Chinese: {
    addBookmark: '添加书签',
    saveTo: '保存到',
    titleLabel: '名称标题',
    urlLabel: '网页链接',
    placeholderTitle: '例如：工作仪表盘',
    placeholderUrl: '例如：app.work.com',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    newCategory: '新建分类',
    createCategoryDesc: '创建一个新的书签分类',
    categoryName: '分类名称',
    placeholderCategory: '例如：日常购物',
    create: '创建',
    editCategoryTitle: '编辑分类',
    editCategoryDesc: '修改分类名称或删除此分类',
    editBookmarkTitle: '编辑书签',
    deleteCategoryTitle: '删除分类',
    deleteCategoryMsg: '您确定要删除此分类及其中的所有书签吗？该操作无法撤销。',
    deleteBookmarkTitle: '删除书签',
    deleteBookmarkMsg: '您确定要删除此书签吗？',
  },
  'Chinese Traditional': {
    addBookmark: '新增書籤',
    saveTo: '儲存至',
    titleLabel: '名稱標題',
    urlLabel: '網頁連結',
    placeholderTitle: '例如：工作儀表板',
    placeholderUrl: '例如：app.work.com',
    cancel: '取消',
    save: '儲存',
    delete: '刪除',
    newCategory: '新增分類',
    createCategoryDesc: '建立一個新的書籤分類',
    categoryName: '分類名稱',
    placeholderCategory: '例如：日常購物',
    create: '建立',
    editCategoryTitle: '編輯分類',
    editCategoryDesc: '修改分類名稱或刪除此分類',
    editBookmarkTitle: '編輯書籤',
    deleteCategoryTitle: '刪除分類',
    deleteCategoryMsg: '您確定要刪除此分類及其中的所有書籤嗎？此操作無法復原。',
    deleteBookmarkTitle: '刪除書籤',
    deleteBookmarkMsg: '您確定要刪除此書籤嗎？',
  },
  Japanese: {
    addBookmark: 'ブックマークを追加',
    saveTo: '保存先',
    titleLabel: 'タイトル',
    urlLabel: 'URL',
    placeholderTitle: '例：仕事用ダッシュボード',
    placeholderUrl: '例：app.work.com',
    cancel: 'キャンセル',
    save: '保存',
    delete: '削除',
    newCategory: '新規カテゴリー',
    createCategoryDesc: '新しいカテゴリーを作成します',
    categoryName: 'カテゴリー名',
    placeholderCategory: '例：ショッピング',
    create: '作成',
    editCategoryTitle: 'カテゴリーを編集',
    editCategoryDesc: 'カテゴリー名の変更または削除',
    editBookmarkTitle: 'ブックマークを編集',
    deleteCategoryTitle: 'カテゴリーの削除',
    deleteCategoryMsg: 'このカテゴリーと含まれるすべてのリンクを削除してもよろしいですか？この操作は元に戻せません。',
    deleteBookmarkTitle: 'ブックマークの削除',
    deleteBookmarkMsg: 'このブックマークを削除してもよろしいですか？',
  },
  Italian: {
    addBookmark: 'Aggiungi preferito',
    saveTo: 'Salva in',
    titleLabel: 'Titolo',
    urlLabel: 'URL',
    placeholderTitle: 'es. Cruscotto di lavoro',
    placeholderUrl: 'es. app.lavoro.com',
    cancel: 'Annulla',
    save: 'Salva',
    delete: 'Elimina',
    newCategory: 'Nuova categoria',
    createCategoryDesc: 'Crea una nuova categoria',
    categoryName: 'Nome categoria',
    placeholderCategory: 'es. Shopping',
    create: 'Crea',
    editCategoryTitle: 'Modifica categoria',
    editCategoryDesc: 'Rinomina o elimina questa categoria',
    editBookmarkTitle: 'Modifica preferito',
    deleteCategoryTitle: 'Elimina categoria',
    deleteCategoryMsg: 'Sei sicuro di voler eliminare questa categoria e tutti i suoi link? Questa azione non può essere annullata.',
    deleteBookmarkTitle: 'Elimina preferito',
    deleteBookmarkMsg: 'Sei sicuro di voler eliminare questo preferito?',
  },
  Russian: {
    addBookmark: 'Добавить закладку',
    saveTo: 'Сохранить в',
    titleLabel: 'Название',
    urlLabel: 'Ссылка',
    placeholderTitle: 'например, Рабочая панель',
    placeholderUrl: 'например, app.work.com',
    cancel: 'Отмена',
    save: 'Сохранить',
    delete: 'Удалить',
    newCategory: 'Новая категория',
    createCategoryDesc: 'Создать новую категорию',
    categoryName: 'Название категории',
    placeholderCategory: 'например, Покупки',
    create: 'Создать',
    editCategoryTitle: 'Редактировать категорию',
    editCategoryDesc: 'Переименовать или удалить категорию',
    editBookmarkTitle: 'Редактировать закладку',
    deleteCategoryTitle: 'Удалить категорию',
    deleteCategoryMsg: 'Вы уверены, что хотите удалить эту категорию и все ее ссылки? Это действие нельзя отменить.',
    deleteBookmarkTitle: 'Удалить закладку',
    deleteBookmarkMsg: 'Вы уверены, что хотите удалить эту закладку?',
  },
  Luxembourgish: {
    addBookmark: 'Bookmark derbäisetzen',
    saveTo: 'Späicheren an',
    titleLabel: 'Titel',
    urlLabel: 'URL',
    placeholderTitle: 'z. B. Aarbechts-Dashboard',
    placeholderUrl: 'z. B. app.work.com',
    cancel: 'Ofbriechen',
    save: 'Späicheren',
    delete: 'Läschen',
    newCategory: 'Nei Kategorie',
    createCategoryDesc: 'Eng nei Kategorie erstellen',
    categoryName: 'Kategorienumm',
    placeholderCategory: 'z. B. Shopping',
    create: 'Erstellen',
    editCategoryTitle: 'Kategorie änneren',
    editCategoryDesc: 'Kategorie ëmbenennen oder läschen',
    editBookmarkTitle: 'Bookmark änneren',
    deleteCategoryTitle: 'Kategorie läschen',
    deleteCategoryMsg: 'Sidd Dir sécher, datt Dir dës Kategorie an all hir Linke läsche wëllt? Dës Aktioun kann net réckgängeg gemaach ginn.',
    deleteBookmarkTitle: 'Bookmark läschen',
    deleteBookmarkMsg: 'Sidd Dir sécher, datt Dir dëse Bookmark läsche wëllt?',
  },
  Dutch: {
    addBookmark: 'Bladwijzer toevoegen',
    saveTo: 'Opslaan in',
    titleLabel: 'Titel',
    urlLabel: 'URL',
    placeholderTitle: 'bijv. Werkdashboard',
    placeholderUrl: 'bijv. app.werk.com',
    cancel: 'Annuleren',
    save: 'Opslaan',
    delete: 'Verwijderen',
    newCategory: 'Nieuwe categorie',
    createCategoryDesc: 'Een nieuwe categorie maken',
    categoryName: 'Categorienaam',
    placeholderCategory: 'bijv. Winkelen',
    create: 'Maken',
    editCategoryTitle: 'Categorie bewerken',
    editCategoryDesc: 'Deze categorie hernoemen of verwijderen',
    editBookmarkTitle: 'Bladwijzer bewerken',
    deleteCategoryTitle: 'Categorie verwijderen',
    deleteCategoryMsg: 'Weet u zeker dat u deze categorie en alle bijbehorende links wilt verwijderen? Dit kan niet ongedaan worden gemaakt.',
    deleteBookmarkTitle: 'Bladwijzer verwijderen',
    deleteBookmarkMsg: 'Weet u zeker dat u deze bladwijzer wilt verwijderen?',
  },
  Swedish: {
    addBookmark: 'Lägg till bokmärke',
    saveTo: 'Spara i',
    titleLabel: 'Titel',
    urlLabel: 'URL',
    placeholderTitle: 't.ex. Arbetsdashboard',
    placeholderUrl: 't.ex. app.arbete.com',
    cancel: 'Avbryt',
    save: 'Spara',
    delete: 'Ta bort',
    newCategory: 'Ny kategori',
    createCategoryDesc: 'Skapa en ny kategori',
    categoryName: 'Kategorinamn',
    placeholderCategory: 't.ex. Shopping',
    create: 'Skapa',
    editCategoryTitle: 'Redigera kategori',
    editCategoryDesc: 'Byt namn på eller ta bort kategorin',
    editBookmarkTitle: 'Redigera bokmärke',
    deleteCategoryTitle: 'Ta bort kategori',
    deleteCategoryMsg: 'Är du säker på att du vill ta bort den här kategorin och alla dess länkar? Åtgärden kan inte ångras.',
    deleteBookmarkTitle: 'Ta bort bokmärke',
    deleteBookmarkMsg: 'Är du säker på att du vill ta bort det här bokmärket?',
  },
  Finnish: {
    addBookmark: 'Lisää kirjanmerkki',
    saveTo: 'Tallenna kohteeseen',
    titleLabel: 'Otsikko',
    urlLabel: 'URL',
    placeholderTitle: 'esim. Työpöytä',
    placeholderUrl: 'esim. app.tyo.com',
    cancel: 'Peruuta',
    save: 'Tallenna',
    delete: 'Poista',
    newCategory: 'Uusi kategoria',
    createCategoryDesc: 'Luo uusi kategoria',
    categoryName: 'Kategorian nimi',
    placeholderCategory: 'esim. Ostokset',
    create: 'Luo',
    editCategoryTitle: 'Muokkaa kategoriaa',
    editCategoryDesc: 'Nimeä kategoria uudelleen tai poista se',
    editBookmarkTitle: 'Muokkaa kirjanmerkkiä',
    deleteCategoryTitle: 'Poista kategoria',
    deleteCategoryMsg: 'Haluatko varmasti poistaa tämän kategorian ja kaikki sen linkit? Tätä toimintoa ei voi perua.',
    deleteBookmarkTitle: 'Poista kirjanmerkki',
    deleteBookmarkMsg: 'Haluatko varmasti poistaa tämän kirjanmerkin?',
  },
  Hindi: {
    addBookmark: 'बुकमार्क जोड़ें',
    saveTo: 'इसमें सहेजें',
    titleLabel: 'शीर्षक',
    urlLabel: 'URL',
    placeholderTitle: 'जैसे: कार्य डैशबोर्ड',
    placeholderUrl: 'जैसे: app.work.com',
    cancel: 'रद्द करें',
    save: 'सहेजें',
    delete: 'हटाएँ',
    newCategory: 'नई श्रेणी',
    createCategoryDesc: 'एक नई श्रेणी बनाएँ',
    categoryName: 'श्रेणी का नाम',
    placeholderCategory: 'जैसे: खरीदारी',
    create: 'बनाएँ',
    editCategoryTitle: 'श्रेणी संपादित करें',
    editCategoryDesc: 'श्रेणी का नाम बदलें या इसे हटाएँ',
    editBookmarkTitle: 'बुकमार्क संपादित करें',
    deleteCategoryTitle: 'श्रेणी हटाएँ',
    deleteCategoryMsg: 'क्या आप वाकई इस श्रेणी और इसके सभी लिंक को हटाना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।',
    deleteBookmarkTitle: 'बुकमार्क हटाएँ',
    deleteBookmarkMsg: 'क्या आप वाकई इस बुकमार्क को हटाना चाहते हैं?',
  },
  Norwegian: {
    addBookmark: 'Legg til bokmerke',
    saveTo: 'Lagre til',
    titleLabel: 'Tittel',
    urlLabel: 'URL',
    placeholderTitle: 'f.eks. Arbeidsoversikt',
    placeholderUrl: 'f.eks. app.arbeid.com',
    cancel: 'Avbryt',
    save: 'Lagre',
    delete: 'Slett',
    newCategory: 'Ny kategori',
    createCategoryDesc: 'Opprett en ny kategori',
    categoryName: 'Kategorinavn',
    placeholderCategory: 'f.eks. Shopping',
    create: 'Opprett',
    editCategoryTitle: 'Rediger kategori',
    editCategoryDesc: 'Gi nytt navn til eller slett denne kategorien',
    editBookmarkTitle: 'Rediger bokmerke',
    deleteCategoryTitle: 'Slett kategori',
    deleteCategoryMsg: 'Er du sikker på at du vil slette denne kategorien og alle dens lenker? Denne handlingen kan ikke angres.',
    deleteBookmarkTitle: 'Slett bokmerke',
    deleteBookmarkMsg: 'Er du sikker på at du vil slette dette bokmerket?',
  },
  Thai: {
    addBookmark: 'เพิ่มบุ๊กมาร์ก',
    saveTo: 'บันทึกไปยัง',
    titleLabel: 'ชื่อเรื่อง',
    urlLabel: 'URL',
    placeholderTitle: 'เช่น แดชบอร์ดงาน',
    placeholderUrl: 'เช่น app.work.com',
    cancel: 'ยกเลิก',
    save: 'บันทึก',
    delete: 'ลบ',
    newCategory: 'หมวดหมู่ใหม่',
    createCategoryDesc: 'สร้างหมวดหมู่ใหม่',
    categoryName: 'ชื่อหมวดหมู่',
    placeholderCategory: 'เช่น ช้อปปิ้ง',
    create: 'สร้าง',
    editCategoryTitle: 'แก้ไขหมวดหมู่',
    editCategoryDesc: 'เปลี่ยนชื่อหรือลบหมวดหมู่นี้',
    editBookmarkTitle: 'แก้ไขบุ๊กมาร์ก',
    deleteCategoryTitle: 'ลบหมวดหมู่',
    deleteCategoryMsg: 'คุณแน่ใจหรือไม่ว่าต้องการลบหมวดหมู่นี้และลิงก์ทั้งหมด? การดำเนินการนี้ไม่สามารถย้อนกลับได้',
    deleteBookmarkTitle: 'ลบบุ๊กมาร์ก',
    deleteBookmarkMsg: 'คุณแน่ใจหรือไม่ว่าต้องการลบบุ๊กมาร์กนี้?',
  },
  Portuguese: {
    addBookmark: 'Adicionar Marcador',
    saveTo: 'Guardar Em',
    titleLabel: 'Título',
    urlLabel: 'URL',
    placeholderTitle: 'ex. Painel de Trabalho',
    placeholderUrl: 'ex. app.trabalho.com',
    cancel: 'Cancelar',
    save: 'Guardar',
    delete: 'Eliminar',
    newCategory: 'Nova Categoria',
    createCategoryDesc: 'Criar uma nova categoria',
    categoryName: 'Nome da Categoria',
    placeholderCategory: 'ex. Compras',
    create: 'Criar',
    editCategoryTitle: 'Editar Categoria',
    editCategoryDesc: 'Renomear ou eliminar esta categoria',
    editBookmarkTitle: 'Editar Marcador',
    deleteCategoryTitle: 'Eliminar Categoria',
    deleteCategoryMsg: 'Tem a certeza de que deseja eliminar esta categoria e todos os seus links? Esta ação não pode ser anulada.',
    deleteBookmarkTitle: 'Eliminar Marcador',
    deleteBookmarkMsg: 'Tem a certeza de que deseja eliminar este marcador?',
  },
  Vietnamese: {
    addBookmark: 'Thêm dấu trang',
    saveTo: 'Lưu vào',
    titleLabel: 'Tiêu đề',
    urlLabel: 'URL',
    placeholderTitle: 'vd: Bảng điều khiển công việc',
    placeholderUrl: 'vd: app.work.com',
    cancel: 'Hủy',
    save: 'Lưu',
    delete: 'Xóa',
    newCategory: 'Danh mục mới',
    createCategoryDesc: 'Tạo một danh mục mới',
    categoryName: 'Tên danh mục',
    placeholderCategory: 'vd: Mua sắm',
    create: 'Tạo',
    editCategoryTitle: 'Chỉnh sửa danh mục',
    editCategoryDesc: 'Đổi tên hoặc xóa danh mục này',
    editBookmarkTitle: 'Chỉnh sửa dấu trang',
    deleteCategoryTitle: 'Xóa danh mục',
    deleteCategoryMsg: 'Bạn có chắc chắn muốn xóa danh mục này và toàn bộ liên kết bên trong? Hành động này không thể hoàn tác.',
    deleteBookmarkTitle: 'Xóa dấu trang',
    deleteBookmarkMsg: 'Bạn có chắc chắn muốn xóa dấu trang này không?',
  },
  Polish: {
    addBookmark: 'Dodaj zakładkę',
    saveTo: 'Zapisz w',
    titleLabel: 'Tytuł',
    urlLabel: 'URL',
    placeholderTitle: 'np. Panel pracy',
    placeholderUrl: 'np. app.work.com',
    cancel: 'Anuluj',
    save: 'Zapisz',
    delete: 'Usuń',
    newCategory: 'Nowa kategoria',
    createCategoryDesc: 'Utwórz nową kategorię',
    categoryName: 'Nazwa kategorii',
    placeholderCategory: 'np. Zakupy',
    create: 'Utwórz',
    editCategoryTitle: 'Edytuj kategorię',
    editCategoryDesc: 'Zmień nazwę lub usuń tę kategorię',
    editBookmarkTitle: 'Edytuj zakładkę',
    deleteCategoryTitle: 'Usuń kategorię',
    deleteCategoryMsg: 'Czy na pewno chcesz usunąć tę kategorię i wszystkie jej linki? Tej operacji nie można cofnąć.',
    deleteBookmarkTitle: 'Usuń zakładkę',
    deleteBookmarkMsg: 'Czy na pewno chcesz usunąć tę zakładkę?',
  },
  Danish: {
    addBookmark: 'Tilføj bogmærke',
    saveTo: 'Gem i',
    titleLabel: 'Titel',
    urlLabel: 'URL',
    placeholderTitle: 'f.eks. Arbejdsdashboard',
    placeholderUrl: 'f.eks. app.work.com',
    cancel: 'Annuller',
    save: 'Gem',
    delete: 'Slet',
    newCategory: 'Ny kategori',
    createCategoryDesc: 'Opret en ny kategori',
    categoryName: 'Kategorinavn',
    placeholderCategory: 'f.eks. Indkøb',
    create: 'Opret',
    editCategoryTitle: 'Rediger kategori',
    editCategoryDesc: 'Omdøb eller slet denne kategori',
    editBookmarkTitle: 'Rediger bogmærke',
    deleteCategoryTitle: 'Slet kategori',
    deleteCategoryMsg: 'Er du sikker på, at du vil slette denne kategori og alle dens links? Denne handling kan ikke fortrydes.',
    deleteBookmarkTitle: 'Slet bogmærke',
    deleteBookmarkMsg: 'Er du sikker på, at du vil slette dette bogmærke?',
  },
  Turkish: {
    addBookmark: 'Yer İmi Ekle',
    saveTo: 'Kaydet',
    titleLabel: 'Başlık',
    urlLabel: 'URL',
    placeholderTitle: 'ör. İş Panosu',
    placeholderUrl: 'ör. app.work.com',
    cancel: 'İptal',
    save: 'Kaydet',
    delete: 'Sil',
    newCategory: 'Yeni Kategori',
    createCategoryDesc: 'Yeni bir kategori oluştur',
    categoryName: 'Kategori Adı',
    placeholderCategory: 'ör. Alışveriş',
    create: 'Oluştur',
    editCategoryTitle: 'Kategoriyi Düzenle',
    editCategoryDesc: 'Bu kategoriyi yeniden adlandırın veya silin',
    editBookmarkTitle: 'Yer İmini Düzenle',
    deleteCategoryTitle: 'Kategoriyi Sil',
    deleteCategoryMsg: 'Bu kategoriyi ve içindeki tüm bağlantıları silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.',
    deleteBookmarkTitle: 'Yer İmini Sil',
    deleteBookmarkMsg: 'Bu yer imini silmek istediğinizden emin misiniz?',
  },
  Greek: {
    addBookmark: 'Προσθήκη σελιδοδείκτη',
    saveTo: 'Αποθήκευση σε',
    titleLabel: 'Τίτλος',
    urlLabel: 'URL',
    placeholderTitle: 'π.χ. Πίνακας εργασίας',
    placeholderUrl: 'π.χ. app.work.com',
    cancel: 'Ακύρωση',
    save: 'Αποθήκευση',
    delete: 'Διαγραφή',
    newCategory: 'Νέα κατηγορία',
    createCategoryDesc: 'Δημιουργία νέας κατηγορίας',
    categoryName: 'Όνομα κατηγορίας',
    placeholderCategory: 'π.χ. Αγορές',
    create: 'Δημιουργία',
    editCategoryTitle: 'Επεξεργασία κατηγορίας',
    editCategoryDesc: 'Μετονομασία ή διαγραφή αυτής της κατηγορίας',
    editBookmarkTitle: 'Επεξεργασία σελιδοδείκτη',
    deleteCategoryTitle: 'Διαγραφή κατηγορίας',
    deleteCategoryMsg: 'Είστε βέβαιοι ότι θέλετε να διαγράψετε αυτήν την κατηγορία και όλους τους συνδέσμους της; Αυτή η ενέργεια δεν μπορεί να αναιρεθεί.',
    deleteBookmarkTitle: 'Διαγραφή σελιδοδείκτη',
    deleteBookmarkMsg: 'Είστε βέβαιοι ότι θέλετε να διαγράψετε αυτόν τον σελιδοδείκτη;',
  },
  Belgum: {
    addBookmark: 'Bladwijzer toevoegen',
    saveTo: 'Opslaan in',
    titleLabel: 'Titel',
    urlLabel: 'URL',
    placeholderTitle: 'bv. Werkdashboard',
    placeholderUrl: 'bv. app.werk.be',
    cancel: 'Annuleren',
    save: 'Opslaan',
    delete: 'Verwijderen',
    newCategory: 'Nieuwe categorie',
    createCategoryDesc: 'Een nieuwe categorie aanmaken',
    categoryName: 'Categorienaam',
    placeholderCategory: 'bv. Winkelen',
    create: 'Aanmaken',
    editCategoryTitle: 'Categorie bewerken',
    editCategoryDesc: 'Deze categorie hernoemen of verwijderen',
    editBookmarkTitle: 'Bladwijzer bewerken',
    deleteCategoryTitle: 'Categorie verwijderen',
    deleteCategoryMsg: 'Weet u zeker dat u deze categorie en alle bijbehorende links wilt verwijderen? Dit kan niet ongedaan worden gemaakt.',
    deleteBookmarkTitle: 'Bladwijzer verwijderen',
    deleteBookmarkMsg: 'Weet u zeker dat u deze bladwijzer wilt verwijderen?',
  },
};

const DEFAULT_CAT_EN_BY_ID: Record<string, string> = {
  default: 'Home',
  'my-folders': 'AI Apps',
  'google-apps': 'Google',
  'ms-office': 'Microsoft',
  tech: 'Technology',
  music: 'Music',
  finance: 'Finance',
  travel: 'Travel',
  shopping: 'Shopping',
  tools: 'Tools',
};

const DEFAULT_CAT_NAMES: Record<string, Record<string, string>> = {
  English: DEFAULT_CAT_EN_BY_ID,
  Chinese: {
    default: '首页',
    'my-folders': 'AI 应用',
    'google-apps': 'Google',
    'ms-office': '微软',
    tech: '科技',
    music: '音乐',
    finance: '金融',
    travel: '旅行',
    shopping: '购物',
    tools: '工具',
  },
  'Chinese Traditional': {
    default: '首頁',
    'my-folders': 'AI 應用',
    'google-apps': 'Google',
    'ms-office': '微軟',
    tech: '科技',
    music: '音樂',
    finance: '金融',
    travel: '旅遊',
    shopping: '購物',
    tools: '工具',
  },
  Spanish: {
    default: 'Inicio',
    'my-folders': 'Apps IA',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Tecnología',
    music: 'Música',
    finance: 'Finanzas',
    travel: 'Viajes',
    shopping: 'Compras',
    tools: 'Herramientas',
  },
  French: {
    default: 'Accueil',
    'my-folders': 'Apps IA',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Technologie',
    music: 'Musique',
    finance: 'Finance',
    travel: 'Voyages',
    shopping: 'Achats',
    tools: 'Outils',
  },
  German: {
    default: 'Start',
    'my-folders': 'KI-Apps',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Technologie',
    music: 'Musik',
    finance: 'Finanzen',
    travel: 'Reisen',
    shopping: 'Einkaufen',
    tools: 'Werkzeuge',
  },
  Japanese: {
    default: 'ホーム',
    'my-folders': 'AI アプリ',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'テクノロジー',
    music: '音楽',
    finance: 'ファイナンス',
    travel: '旅行',
    shopping: 'ショッピング',
    tools: 'ツール',
  },
  Korean: {
    default: '홈',
    'my-folders': 'AI 앱',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: '테크',
    music: '음악',
    finance: '금융',
    travel: '여행',
    shopping: '쇼핑',
    tools: '도구',
  },
  Italian: {
    default: 'Home',
    'my-folders': 'App IA',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Tecnologia',
    music: 'Musica',
    finance: 'Finanza',
    travel: 'Viaggi',
    shopping: 'Shopping',
    tools: 'Strumenti',
  },
  Russian: {
    default: 'Главная',
    'my-folders': 'ИИ-сервисы',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Технологии',
    music: 'Музыка',
    finance: 'Финансы',
    travel: 'Путешествия',
    shopping: 'Покупки',
    tools: 'Инструменты',
  },
  Luxembourgish: {
    default: 'Startsäit',
    'my-folders': 'KI-Apps',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Technologie',
    music: 'Musek',
    finance: 'Finanzen',
    travel: 'Reesen',
    shopping: 'Akafen',
    tools: 'Tools',
  },
  Dutch: {
    default: 'Start',
    'my-folders': 'AI-apps',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Technologie',
    music: 'Muziek',
    finance: 'Financiën',
    travel: 'Reizen',
    shopping: 'Winkelen',
    tools: 'Hulpmiddelen',
  },
  Swedish: {
    default: 'Hem',
    'my-folders': 'AI-appar',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Teknik',
    music: 'Musik',
    finance: 'Ekonomi',
    travel: 'Resor',
    shopping: 'Shopping',
    tools: 'Verktyg',
  },
  Finnish: {
    default: 'Koti',
    'my-folders': 'Tekoälysovellukset',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Teknologia',
    music: 'Musiikki',
    finance: 'Talous',
    travel: 'Matkailu',
    shopping: 'Ostokset',
    tools: 'Työkalut',
  },
  Hindi: {
    default: 'होम',
    'my-folders': 'AI ऐप्स',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'प्रौद्योगिकी',
    music: 'संगीत',
    finance: 'वित्त',
    travel: 'यात्रा',
    shopping: 'खरीदारी',
    tools: 'उपकरण',
  },
  Norwegian: {
    default: 'Hjem',
    'my-folders': 'AI-apper',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Teknologi',
    music: 'Musikk',
    finance: 'Finans',
    travel: 'Reise',
    shopping: 'Shopping',
    tools: 'Verktøy',
  },
  Thai: {
    default: 'หน้าหลัก',
    'my-folders': 'แอป AI',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'เทคโนโลยี',
    music: 'ดนตรี',
    finance: 'การเงิน',
    travel: 'ท่องเที่ยว',
    shopping: 'ช้อปปิ้ง',
    tools: 'เครื่องมือ',
  },
  Portuguese: {
    default: 'Início',
    'my-folders': 'Apps de IA',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Tecnologia',
    music: 'Música',
    finance: 'Finanças',
    travel: 'Viagens',
    shopping: 'Compras',
    tools: 'Ferramentas',
  },
  Vietnamese: {
    default: 'Trang chủ',
    'my-folders': 'Ứng dụng AI',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Công nghệ',
    music: 'Âm nhạc',
    finance: 'Tài chính',
    travel: 'Du lịch',
    shopping: 'Mua sắm',
    tools: 'Công cụ',
  },
  Polish: {
    default: 'Start',
    'my-folders': 'Aplikacje AI',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Technologia',
    music: 'Muzyka',
    finance: 'Finanse',
    travel: 'Podróże',
    shopping: 'Zakupy',
    tools: 'Narzędzia',
  },
  Danish: {
    default: 'Hjem',
    'my-folders': 'AI-apps',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Teknologi',
    music: 'Musik',
    finance: 'Finans',
    travel: 'Rejser',
    shopping: 'Shopping',
    tools: 'Værktøjer',
  },
  Turkish: {
    default: 'Ana Sayfa',
    'my-folders': 'YZ Uygulamaları',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Teknoloji',
    music: 'Müzik',
    finance: 'Finans',
    travel: 'Seyahat',
    shopping: 'Alışveriş',
    tools: 'Araçlar',
  },
  Greek: {
    default: 'Αρχική',
    'my-folders': 'Εφαρμογές AI',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Τεχνολογία',
    music: 'Μουσική',
    finance: 'Οικονομικά',
    travel: 'Ταξίδια',
    shopping: 'Αγορές',
    tools: 'Εργαλεία',
  },
  Belgum: {
    default: 'Start',
    'my-folders': 'AI-apps',
    'google-apps': 'Google',
    'ms-office': 'Microsoft',
    tech: 'Technologie',
    music: 'Muziek',
    finance: 'Financiën',
    travel: 'Reizen',
    shopping: 'Winkelen',
    tools: 'Hulpmiddelen',
  },
};

const LINKS_EXTRA_T: Record<string, { addCategory: string; editOrDelete: string }> = {
  English: { addCategory: 'Add Category', editOrDelete: 'Edit or delete' },
  Chinese: { addCategory: '添加分类', editOrDelete: '编辑或删除' },
  'Chinese Traditional': { addCategory: '新增分類', editOrDelete: '編輯或刪除' },
  Spanish: { addCategory: 'Añadir categoría', editOrDelete: 'Editar o eliminar' },
  French: { addCategory: 'Ajouter une catégorie', editOrDelete: 'Modifier ou supprimer' },
  German: { addCategory: 'Kategorie hinzufügen', editOrDelete: 'Bearbeiten oder löschen' },
  Japanese: { addCategory: 'カテゴリーを追加', editOrDelete: '編集または削除' },
  Korean: { addCategory: '카테고리 추가', editOrDelete: '편집 또는 삭제' },
  Italian: { addCategory: 'Aggiungi categoria', editOrDelete: 'Modifica o elimina' },
  Russian: { addCategory: 'Добавить категорию', editOrDelete: 'Изменить или удалить' },
  Luxembourgish: { addCategory: 'Kategorie derbäisetzen', editOrDelete: 'Änneren oder läschen' },
  Dutch: { addCategory: 'Categorie toevoegen', editOrDelete: 'Bewerken of verwijderen' },
  Swedish: { addCategory: 'Lägg till kategori', editOrDelete: 'Redigera eller ta bort' },
  Finnish: { addCategory: 'Lisää kategoria', editOrDelete: 'Muokkaa tai poista' },
  Hindi: { addCategory: 'श्रेणी जोड़ें', editOrDelete: 'संपादित करें या हटाएँ' },
  Norwegian: { addCategory: 'Legg til kategori', editOrDelete: 'Rediger eller slett' },
  Thai: { addCategory: 'เพิ่มหมวดหมู่', editOrDelete: 'แก้ไขหรือลบ' },
  Portuguese: { addCategory: 'Adicionar Categoria', editOrDelete: 'Editar ou eliminar' },
  Vietnamese: { addCategory: 'Thêm danh mục', editOrDelete: 'Chỉnh sửa hoặc xóa' },
  Polish: { addCategory: 'Dodaj kategorię', editOrDelete: 'Edytuj lub usuń' },
  Danish: { addCategory: 'Tilføj kategori', editOrDelete: 'Rediger eller slet' },
  Turkish: { addCategory: 'Kategori Ekle', editOrDelete: 'Düzenle veya sil' },
  Greek: { addCategory: 'Προσθήκη κατηγορίας', editOrDelete: 'Επεξεργασία ή διαγραφή' },
  Belgum: { addCategory: 'Categorie toevoegen', editOrDelete: 'Bewerken of verwijderen' },
};

const getCategoryDisplayName = (cat: Category, language: string): string => {
  const defaultEn = DEFAULT_CAT_EN_BY_ID[cat.id];
  if (defaultEn && cat.name === defaultEn) {
    return DEFAULT_CAT_NAMES[language]?.[cat.id] || cat.name;
  }
  return cat.name;
};

const FAVICON_CACHE_STORAGE_KEY = 'GeekTabs_favicon_cache_v2';
const FAVICON_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
const faviconMemoryCache = new Map<string, { url: string | null; ts: number }>();
const faviconInFlight = new Map<string, Promise<string | null>>();

const loadFaviconFromStorage = (key: string): string | null | undefined => {
  const mem = faviconMemoryCache.get(key);
  if (mem && Date.now() - mem.ts < FAVICON_CACHE_TTL) return mem.url;
  try {
    const raw = localStorage.getItem(FAVICON_CACHE_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Record<string, { url: string | null; ts: number }>;
    const entry = parsed?.[key];
    if (entry && Date.now() - entry.ts < FAVICON_CACHE_TTL) {
      faviconMemoryCache.set(key, entry);
      return entry.url;
    }
  } catch {
    // ignore storage read error
  }
  return undefined;
};

const saveFaviconToStorage = (key: string, iconUrl: string | null) => {
  const entry = { url: iconUrl, ts: Date.now() };
  faviconMemoryCache.set(key, entry);
  try {
    const raw = localStorage.getItem(FAVICON_CACHE_STORAGE_KEY);
    const parsed: Record<string, { url: string | null; ts: number }> = raw ? JSON.parse(raw) : {};
    parsed[key] = entry;
    const keys = Object.keys(parsed);
    if (keys.length > 300) {
      keys.sort((a, b) => (parsed[a]?.ts || 0) - (parsed[b]?.ts || 0));
      for (const oldKey of keys.slice(0, keys.length - 300)) {
        delete parsed[oldKey];
      }
    }
    localStorage.setItem(FAVICON_CACHE_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore storage write error
  }
};

const getFaviconCacheKey = (rawUrl: string): string | null => {
  try {
    const parsed = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
    return `${parsed.origin}${parsed.pathname === '/' ? '' : parsed.pathname}`;
  } catch {
    return null;
  }
};

const resolveBookmarkFavicon = (rawUrl: string): Promise<string | null> => {
  const key = getFaviconCacheKey(rawUrl);
  if (!key) return Promise.resolve(null);

  const cached = loadFaviconFromStorage(key);
  if (cached !== undefined) return Promise.resolve(cached);

  const existing = faviconInFlight.get(key);
  if (existing) return existing;

  const req = fetch(`/api/favicon?url=${encodeURIComponent(rawUrl)}`)
    .then((r) => (r.ok ? r.json() : { iconUrl: null }))
    .then((data) => {
      const iconUrl = typeof data?.iconUrl === 'string' && data.iconUrl ? data.iconUrl : null;
      saveFaviconToStorage(key, iconUrl);
      return iconUrl;
    })
    .catch(() => null)
    .finally(() => {
      faviconInFlight.delete(key);
    });

  faviconInFlight.set(key, req);
  return req;
};

const getFavicon = (url: string) => {
  try {
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const domain = new URL(normalized).hostname;
    if (domain.includes('alphawibes.com') || domain.includes('alphawibes')) {
      return '/assets/alphawibes.png';
    }
    return `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent('https://' + domain)}&size=256`;
  } catch {
    return null;
  }
};

const BookmarkFavicon: React.FC<{ link: Link }> = ({ link }) => {
  const normalizedUrl = /^https?:\/\//i.test(link.url) ? link.url : `https://${link.url}`;
  const lowerUrl = normalizedUrl.toLowerCase();
  const title = (link.title || '').toLowerCase().trim();
  const isRoundedIcon =
    lowerUrl.includes('github.com') ||
    lowerUrl.includes('tiktok.com') ||
    lowerUrl.includes('netflix.com') ||
    lowerUrl.includes('grok') ||
    lowerUrl.includes('x.com') ||
    lowerUrl.includes('twitter.com') ||
    title === 'github' ||
    title === 'tiktok' ||
    title === 'netflix' ||
    title === 'grok';

  let domain = '';
  try {
    domain = new URL(normalizedUrl).hostname;
  } catch {
    domain = '';
  }

  const cacheKey = getFaviconCacheKey(normalizedUrl);
  const initialCached = cacheKey ? loadFaviconFromStorage(cacheKey) : undefined;
  const gstaticFallback = getFavicon(normalizedUrl);
  const ddgFallback = domain ? `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico` : null;

  const [resolvedUrl, setResolvedUrl] = useState<string | null>(() =>
    initialCached !== undefined ? initialCached : null
  );
  const [fallbackStep, setFallbackStep] = useState<number>(0);

  useEffect(() => {
    let active = true;
    setFallbackStep(0);
    const cachedNow = cacheKey ? loadFaviconFromStorage(cacheKey) : undefined;
    if (cachedNow !== undefined) {
      setResolvedUrl(cachedNow);
      return;
    }
    setResolvedUrl(null);
    resolveBookmarkFavicon(normalizedUrl).then((url) => {
      if (active && url) {
        setResolvedUrl(url);
        setFallbackStep(0);
      }
    });
    return () => {
      active = false;
    };
  }, [normalizedUrl, cacheKey]);

  const candidates: string[] = [];
  if (resolvedUrl) candidates.push(resolvedUrl);
  if (gstaticFallback && !candidates.includes(gstaticFallback)) candidates.push(gstaticFallback);
  if (ddgFallback && !candidates.includes(ddgFallback)) candidates.push(ddgFallback);

  const activeSrc = candidates[fallbackStep];

  if (!activeSrc) {
    const initial = (link.title?.trim()?.[0] || domain.replace(/^www\./, '')[0] || '?').toUpperCase();
    return (
      <div
        className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold text-sm flex items-center justify-center shrink-0 transition-all group-hover:scale-110 duration-300"
        aria-hidden="true"
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt=""
      className={`w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300 ${
        isRoundedIcon ? 'rounded-full object-cover' : 'object-contain'
      }`}
      referrerPolicy="no-referrer"
      onError={() => {
        setFallbackStep((prev) => prev + 1);
      }}
    />
  );
};

const renderBookmarkBrandIcon = (link: Link) => {
  const title = (link.title || '').toLowerCase().trim();
  const url = (link.url || '').toLowerCase();

  // Reddit (Classic Snoo Robot Head)
  if (title === 'reddit' || url.includes('reddit.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <circle cx="12" cy="12" r="11" fill="#FF4500" />
        <path
          d="M12 9.4l1.15-3.45 2.75.6"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16.7" cy="6.75" r="1.2" fill="#ffffff" />
        <circle cx="6.2" cy="12.2" r="1.55" fill="#ffffff" />
        <circle cx="17.8" cy="12.2" r="1.55" fill="#ffffff" />
        <ellipse cx="12" cy="13.8" rx="5.75" ry="4.25" fill="#ffffff" />
        <circle cx="9.75" cy="13.25" r="1.05" fill="#FF4500" />
        <circle cx="14.25" cy="13.25" r="1.05" fill="#FF4500" />
        <path
          d="M9.65 15.55c.7.68 1.48 1.0 2.35 1.0s1.65-.32 2.35-1.0"
          fill="none"
          stroke="#FF4500"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Travelocity (Official Three-Star Brand Mark)
  if (title === 'travelocity' || url.includes('travelocity.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <polygon
          points="17.71,1.99 17.53,6.74 21.88,8.67 17.31,9.97 16.82,14.7 14.17,10.75 9.52,11.75 12.46,8.01 10.07,3.89 14.53,5.53"
          fill="#0073B2"
        />
        <polygon
          points="4.82,10.63 6.9,13.35 10.18,12.38 8.25,15.2 10.18,18.02 6.9,17.05 4.82,19.77 4.72,16.35 1.5,15.2 4.72,14.05"
          fill="#F36A00"
        />
        <polygon
          points="15.1,15.71 15.29,17.89 17.4,18.54 15.37,19.4 15.41,21.59 13.97,19.94 11.89,20.65 13.02,18.77 11.7,17.01 13.84,17.51"
          fill="#004A80"
        />
      </svg>
    );
  }

  // Microsoft OneDrive (Official Cloud Icon)
  if (title === 'onedrive' || title === 'one drive' || url.includes('onedrive.live.com') || url.includes('onedrive')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        {/* Back Cloud */}
        <path
          d="M19.35 10.04C18.67 6.59 15.64 4 12 4 8.7 4 5.9 6.2 5.2 9.2 2.3 9.6 0 12.1 0 15.2 0 18.4 2.6 21 5.8 21H19c2.8 0 5-2.2 5-5 0-2.6-2-4.8-4.65-4.96z"
          fill="#0078D4"
        />
        {/* Front Highlight Cloud */}
        <path
          d="M14.2 9.5c-2.4 0-4.4 1.6-5 3.9a4.2 4.2 0 0 0-3.7 4.1c0 .3.03.6.09.8A3.4 3.4 0 0 0 3 21.2 3 3 0 0 0 6 24.2h11.5a3.5 3.5 0 0 0 3.5-3.5c0-1.8-1.3-3.3-3.1-3.5A4.5 4.5 0 0 0 14.2 9.5z"
          fill="#28A8EA"
          opacity="0.95"
        />
        {/* Depth Arc */}
        <path
          d="M19.35 10.04C18.67 6.59 15.64 4 12 4c-.39 0-.77.04-1.14.11 1.75 1.5 2.87 3.73 2.87 6.22 0 .34-.03.68-.08 1.01.62-.22 1.28-.34 1.98-.34 2.76 0 5.09 1.84 5.72 4.34.62-.87 1-1.94 1-3.1 0-2.64-2.05-4.78-4.65-4.96z"
          fill="#0364B8"
          opacity="0.75"
        />
      </svg>
    );
  }

  // Spotify
  if (title === 'spotify' || url.includes('spotify.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <circle cx="12" cy="12" r="11" fill="#1DB954" />
        <path d="M17.2 16.1a.7.7 0 0 1-1 .2c-2.7-1.7-6.2-2.1-10.2-1.1a.7.7 0 1 1-.4-1.4c4.4-1 8.2-.6 11.3 1.3.3.2.4.7.3 1zm1.4-3.1a.9.9 0 0 1-1.2.3c-3.1-1.9-7.9-2.5-11.6-1.3a.9.9 0 1 1-.6-1.7c4.3-1.3 9.5-.7 13.1 1.5.4.3.5.8.3 1.2zm.1-3.2c-3.7-2.2-9.9-2.4-13.4-1.3a1.1 1.1 0 1 1-.7-2.1c4.2-1.3 11-1 15.2 1.5a1.1 1.1 0 0 1-1.1 1.9z" fill="#000000" />
      </svg>
    );
  }

  // Apple Music
  if (title === 'apple music' || url.includes('music.apple.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <defs>
          <linearGradient id="amGradIcon" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FA2456" />
            <stop offset="100%" stopColor="#FD3B30" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="url(#amGradIcon)" />
        <path d="M16.8 6.5v8.5a2.5 2.5 0 1 1-2.2-2.5V8.8l-5.6 1.2v6a2.5 2.5 0 1 1-2.2-2.5V8.2c0-.7.5-1.2 1.2-1.4l7.2-1.5c.9-.2 1.6.4 1.6 1.2z" fill="#ffffff" />
      </svg>
    );
  }

  // Amazon Music
  if (title === 'amazon music' || url.includes('music.amazon.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <text x="12" y="11.5" textAnchor="middle" fill="#FF9900" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="7.2" letterSpacing="-0.3">music</text>
        <path d="M5.5 15.2c4.2 2.6 9.5 2.5 13-0.2.2-.2.4 0 .3.2-3.7 3.2-9.5 3.3-13.6.5-.2-.1-.1-.4.3-.5z" fill="#FF9900" />
        <path d="M19 14.2c.4.6.9 1.4 1.2 1.9-.3.2-1.1.2-1.9.1.2-.5.5-1.3.7-2z" fill="#FF9900" />
      </svg>
    );
  }

  // Tidal
  if (title === 'tidal' || url.includes('tidal.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <g fill="#FFC800" transform="translate(12, 12) scale(0.68) translate(-12, -12)">
          <polygon points="4,7 7,4 10,7 7,10" />
          <polygon points="9,7 12,4 15,7 12,10" />
          <polygon points="14,7 17,4 20,7 17,10" />
          <polygon points="9,12 12,9 15,12 12,15" />
        </g>
      </svg>
    );
  }

  // Deezer
  if (title === 'deezer' || url.includes('deezer.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <g fill="#9333EA">
          <rect x="2" y="15" width="3" height="3" rx="0.5" />
          <rect x="6.5" y="15" width="3" height="3" rx="0.5" />
          <rect x="6.5" y="11" width="3" height="3" rx="0.5" />
          <rect x="11" y="15" width="3" height="3" rx="0.5" />
          <rect x="11" y="11" width="3" height="3" rx="0.5" />
          <rect x="11" y="7" width="3" height="3" rx="0.5" />
          <rect x="15.5" y="15" width="3" height="3" rx="0.5" />
          <rect x="15.5" y="11" width="3" height="3" rx="0.5" />
          <rect x="15.5" y="7" width="3" height="3" rx="0.5" />
          <rect x="15.5" y="3" width="3" height="3" rx="0.5" />
          <rect x="20" y="15" width="3" height="3" rx="0.5" />
          <rect x="20" y="11" width="3" height="3" rx="0.5" />
        </g>
      </svg>
    );
  }

  // YouTube Music
  if (title === 'youtube music' || url.includes('music.youtube.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <circle cx="12" cy="12" r="11" fill="#FF0000" />
        <circle cx="12" cy="12" r="6.8" fill="none" stroke="#ffffff" strokeWidth="1.8" />
        <polygon points="10.2,8.8 15.2,12 10.2,15.2" fill="#ffffff" />
      </svg>
    );
  }

  // Line Music
  if (title === 'line music' || url.includes('music.line.me')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path d="M19.5 5.5v10a3 3 0 1 1-2.5-2.9V8.2l-7.5 1.6v7.7a3 3 0 1 1-2.5-2.9V7.2a1.2 1.2 0 0 1 1-1.2l9-1.9c1-.2 2 .5 2 1.6z" fill="none" stroke="#00C73C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // Pandora
  if (title === 'pandora' || url.includes('pandora.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path d="M4 3h10c5.2 0 8 3 8 7 0 4.2-3 7-8.2 7h-4v4.5a.8.8 0 0 1-.8.8H4.8a.8.8 0 0 1-.8-.8V3.8c0-.4.4-.8.8-.8h-.8z" fill="#3B82F6" />
      </svg>
    );
  }

  // YouTube
  if (title === 'youtube' || (url.includes('youtube.com') && !url.includes('music.youtube.com'))) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <rect x="2" y="4.5" width="20" height="15" rx="4.5" fill="#FF0000" />
        <polygon points="10,8.5 16,12 10,15.5" fill="#ffffff" />
      </svg>
    );
  }

  // SoundCloud
  if (title === 'soundcloud' || url.includes('soundcloud.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path d="M1.5 14.5a.6.6 0 0 1 1.2 0v1.8a.6.6 0 0 1-1.2 0v-1.8zm2.4-2.8a.6.6 0 0 1 1.2 0v5.8a.6.6 0 0 1-1.2 0v-5.8zm2.4-1.8a.6.6 0 0 1 1.2 0v8a.6.6 0 0 1-1.2 0v-8zm2.4-1a.6.6 0 0 1 1.2 0v9.5a.6.6 0 0 1-1.2 0v-9.5zm2.4 1.2a.6.6 0 0 1 1.2 0v8.8a.6.6 0 0 1-1.2 0v-8.8zm2.6-.8c.4-.7 1.1-1.3 2-1.5 2-.4 3.8.9 4.1 2.9 1.8.2 3.2 1.8 3.2 3.6 0 2-1.6 3.7-3.7 3.7H13.7v-8.7z" fill="#FF5500" />
      </svg>
    );
  }

  // Qobuz
  if (title === 'qobuz' || url.includes('qobuz.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <circle cx="11.5" cy="11.5" r="9" fill="none" stroke="#0099D8" strokeWidth="2.5" />
        <circle cx="11.5" cy="11.5" r="5" fill="#0099D8" />
        <circle cx="11.5" cy="11.5" r="1.5" fill="#ffffff" />
        <path d="M16 16l4.5 4.5" stroke="#0099D8" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  // Audible
  if (title === 'audible' || url.includes('audible.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path d="M2.5 16.5c4-2.8 15-2.8 19 0" fill="none" stroke="#F8991D" strokeWidth="2" strokeLinecap="round" />
        <path d="M5.5 13.5c3.2-2.2 9.8-2.2 13 0" fill="none" stroke="#F8991D" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M8.5 10.5c2.2-1.5 4.8-1.5 7 0" fill="none" stroke="#F8991D" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  // Dailymotion
  if (title === 'dailymotion' || url.includes('dailymotion.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path d="M18.8 2.5v13.8c0 4.2-3.4 7.2-7.8 7.2-4.5 0-7.8-3.3-7.8-7.8 0-4.5 3.3-7.8 7.8-7.8 1.9 0 3.7.7 5.1 2V2.5h2.7zm-2.7 13.2c0-3-2.3-5.3-5.2-5.3-2.9 0-5.2 2.3-5.2 5.3s2.3 5.3 5.2 5.3c2.9 0 5.2-2.3 5.2-5.3z" fill="#0066DC" />
      </svg>
    );
  }

  // Veoh
  if (title === 'veoh' || url.includes('veoh.com')) {
    return (
      <svg viewBox="0 0 32 24" className="w-8 h-6 md:w-9 md:h-7 transition-all group-hover:scale-110 duration-300">
        <text x="1.5" y="17" fill="#0099FF" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="13">ve</text>
        <circle cx="19.5" cy="13.2" r="4.2" fill="#00B4D8" />
        <polygon points="18.5,11.2 21.5,13.2 18.5,15.2" fill="#ffffff" />
        <text x="24.5" y="17" fill="#00C49F" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="13">h</text>
      </svg>
    );
  }

  // Vimeo
  if (title === 'vimeo' || url.includes('vimeo.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path d="M22.5 6.2c-.1 2.3-1.7 5.5-4.8 9.5-3.2 4.2-5.9 6.3-8.1 6.3-1.4 0-2.6-1.3-3.6-3.8-.7-2.6-1.4-5.1-2.1-7.7-.8-2.6-1.6-3.9-2.4-3.9-.2 0-.8.4-1.9 1.2L0 8.5c1.2-1.1 2.4-2.2 3.6-3.2 1.7-1.4 2.9-2.2 3.7-2.3 1.9-.2 3.1 1.1 3.5 3.9.5 3 .8 4.9 1 5.7.6 2.7 1.3 4 2.1 4 .6 0 1.5-.9 2.7-2.7 1.2-1.8 1.8-3.1 1.9-4 .2-1.3-.4-2-1.8-2-.7 0-1.4.2-2.1.5 1.4-4.5 4.1-6.6 8-6.4 2.8.2 4.1 1.9 3.9 4.2z" fill="#1AB7EA" />
      </svg>
    );
  }

  // Beatport
  if (title === 'beatport' || url.includes('beatport.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path d="M12.5 3.5a1.8 1.8 0 0 1 1.8 1.8v6.2a5.5 5.5 0 1 1-3.6-5.2V5.3a1.8 1.8 0 0 1 1.8-1.8zm-1.8 9.2a3.5 3.5 0 1 0 3.5 3.5 3.5 3.5 0 0 0-3.5-3.5z" fill="#00EC99" />
      </svg>
    );
  }

  // Soundtify (Official Website Logo)
  if (title === 'soundtify' || url.includes('soundtify')) {
    return (
      <img
        src="https://soundtify.dpdns.org/favicon.svg"
        alt="Soundtify"
        className="w-7 h-7 md:w-8 md:h-8 rounded-lg object-contain transition-all group-hover:scale-110 duration-300"
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget;
          const fallback = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="120" fill="%23512feb"/><circle cx="180" cy="210" r="36" fill="white"/><circle cx="332" cy="210" r="36" fill="white"/><path d="M150 320 Q256 430 362 320" stroke="white" stroke-width="36" stroke-linecap="round" fill="none"/></svg>';
          if (target.src !== fallback) {
            target.src = fallback;
          }
        }}
      />
    );
  }

  // AlphaWibes (Official Logo - https://alphawibes.com/)
  if (title === 'alphawibes' || title.includes('alphawibes') || url.includes('alphawibes.com') || url.includes('alphawibes')) {
    return (
      <img
        src="/assets/alphawibes.png"
        alt="AlphaWibes"
        className="w-7 h-7 md:w-8 md:h-8 rounded-full object-cover transition-all group-hover:scale-110 duration-300 shadow-xs"
        onError={(e) => {
          const target = e.currentTarget;
          const fallback = 'https://yt3.googleusercontent.com/ejpfYo_hnfR20Uae_DmyvTH5kH01q5gEMtFFhNKbopGq9EJYLbW37mhLsthhhsOlnCNHaFZPgA=s500-c-k-c0x00ffffff-no-rj';
          if (target.src !== fallback) {
            target.src = fallback;
          }
        }}
      />
    );
  }

  // Discovery (Official Website Logo)
  if (title === 'discovery' || url.includes('wisenavigation.dpdns.org') || url.includes('wisenavigation')) {
    return (
      <img
        src="https://wisenavigation.dpdns.org/images/metapanel-t.png"
        alt="Discovery"
        className="w-7 h-7 md:w-8 md:h-8 object-contain transition-all group-hover:scale-110 duration-300"
        onError={(e) => {
          const target = e.currentTarget;
          const fallback = getFavicon(link.url);
          if (fallback && target.src !== fallback) {
            target.src = fallback;
          }
        }}
      />
    );
  }

  // PurestWay (Official Website Logo)
  if (title === 'purestway' || url.includes('purestway.substack.com') || url.includes('purestway')) {
    return (
      <img
        src="https://substackcdn.com/image/fetch/$s_!kHL2!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fd3c839f3-03d2-4267-aeca-545261517888%2Fapple-touch-icon-180x180.png"
        alt="PurestWay"
        className="w-7 h-7 md:w-8 md:h-8 rounded-full object-cover transition-all group-hover:scale-110 duration-300"
        onError={(e) => {
          const target = e.currentTarget;
          const fallback = getFavicon(link.url);
          if (fallback && target.src !== fallback) {
            target.src = fallback;
          }
        }}
      />
    );
  }

  // Clideo (Official Website Logo)
  if (title === 'clideo' || url.includes('clideo.com') || url.includes('clideo')) {
    return (
      <svg viewBox="0 0 32 32" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300" fill="none">
        <defs>
          <linearGradient id="clideoLinearGrad" x1="0" y1="0.945312" x2="0" y2="31.0543" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3291FF" />
            <stop offset="1" stopColor="#00D58E" />
          </linearGradient>
        </defs>
        <path
          d="M24.92 12.5833C22.38 10.2943 19.57 8.24431 16.5 6.47531C13.43 4.70431 10.25 3.28531 7 2.23531C5.45 1.71531 3.88 1.29531 2.31 0.945312C1.82 2.48431 1.41 4.05531 1.08 5.65431C0.37 8.99431 0 12.4443 0 15.9933C0 19.5443 0.37 23.0033 1.08 26.3453C1.41 27.9453 1.82 29.5153 2.309 31.0543C3.879 30.7043 5.45 30.2843 6.999 29.7653C10.249 28.7143 13.429 27.3043 16.499 25.5253C19.569 23.7543 22.379 21.7053 24.919 19.4143C26.139 18.3343 27.289 17.1953 28.379 16.0043C27.29 14.8043 26.14 13.6633 24.92 12.5833ZM7 22.9253V9.07431L19 16.0033L7 22.9253Z"
          fill="url(#clideoLinearGrad)"
        />
      </svg>
    );
  }

  // RecordCast (Official Website Logo)
  if (title.toLowerCase().includes('recordcast') || url.includes('recordcast.com') || url.includes('recordcast')) {
    return (
      <img
        src="https://www.recordcast.com/templates/site/favicon.ico"
        alt="RecordCast"
        className="w-7 h-7 md:w-8 md:h-8 object-contain transition-all group-hover:scale-110 duration-300"
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget;
          const fallback = getFavicon(link.url) || 'https://www.recordcast.com/favicon.ico';
          if (fallback && target.src !== fallback) {
            target.src = fallback;
          }
        }}
      />
    );
  }

  // Apowersoft Audio Recorder (Official Website Logo)
  if (title.toLowerCase().includes('apowersoft') || url.includes('apowersoft.com') || url.includes('free-audio-recorder')) {
    return (
      <img
        src="https://cfcdn.apowersoft.info/common/apple-touch-icon/apowersoft.png"
        alt="Apowersoft"
        className="w-7 h-7 md:w-8 md:h-8 rounded-lg object-contain transition-all group-hover:scale-110 duration-300"
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget;
          const fallback = 'https://www.apowersoft.com/favicon.ico';
          if (target.src !== fallback) {
            target.src = fallback;
          }
        }}
      />
    );
  }

  // Substack
  if (url.includes('substack.com') || title === 'substack') {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 text-[#FF671F] transition-all group-hover:scale-110 duration-300" fill="currentColor">
        <path d="M22.539 8.242H1.46V5.406h21.078v2.836zM1.46 10.881H22.54v2.834H1.46V10.88zM1.46 16.353h21.078l-10.539 6.054-10.539-6.054z"/>
      </svg>
    );
  }

  // Word
  if (title === 'word' || title === 'microsoft word' || url.includes('/launch/word')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <rect x="5.5" y="2" width="16.5" height="20" rx="2" fill="#185abd" />
        <rect x="7" y="4" width="13" height="2" rx="1" fill="#41a5ee" opacity="0.8" />
        <rect x="7" y="8" width="13" height="2" rx="1" fill="#ffffff" opacity="0.7" />
        <rect x="7" y="12" width="9" height="2" rx="1" fill="#ffffff" opacity="0.7" />
        <rect x="7" y="16" width="11" height="2" rx="1" fill="#ffffff" opacity="0.7" />
        <rect x="2" y="4.5" width="11" height="15" rx="2" fill="#103f91" />
        <path d="M4.5 7.5h1.7l1.3 5.4 1.3-5.4h1.7l-2.1 8h-1.6l-1.3-5-1.3 5h-1.6l-2.1-8z" fill="#ffffff" />
      </svg>
    );
  }

  // Excel
  if (title === 'excel' || title === 'microsoft excel' || url.includes('/launch/excel')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <rect x="5.5" y="2" width="16.5" height="20" rx="2" fill="#107c41" />
        <rect x="7" y="4.5" width="6" height="6.5" rx="0.5" fill="#33c481" opacity="0.9" />
        <rect x="14" y="4.5" width="6" height="6.5" rx="0.5" fill="#185abd" opacity="0.1" />
        <rect x="7" y="12" width="6" height="7.5" rx="0.5" fill="#ffffff" opacity="0.4" />
        <rect x="14" y="12" width="6" height="7.5" rx="0.5" fill="#33c481" opacity="0.9" />
        <rect x="2" y="4.5" width="11" height="15" rx="2" fill="#0b552b" />
        <path d="M4.5 7.5h1.9l1.6 2.8 1.6-2.8h1.9l-2.5 4 2.6 4h-1.9l-1.7-2.9-1.7 2.9h-1.9l2.6-4-2.5-4z" fill="#ffffff" />
      </svg>
    );
  }

  // OneNote
  if (title === 'onenote' || title === 'microsoft onenote' || url.includes('/launch/onenote')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <rect x="5.5" y="2" width="16.5" height="20" rx="2" fill="#7719aa" />
        <rect x="12" y="4" width="8" height="2.5" rx="0.5" fill="#b062e8" opacity="0.9" />
        <rect x="12" y="8" width="8" height="2.5" rx="0.5" fill="#b062e8" opacity="0.9" />
        <rect x="12" y="12" width="8" height="2.5" rx="0.5" fill="#b062e8" opacity="0.9" />
        <rect x="12" y="16" width="8" height="2.5" rx="0.5" fill="#b062e8" opacity="0.9" />
        <rect x="2" y="4.5" width="11" height="15" rx="2" fill="#4c0b70" />
        <path d="M4.6 7.5h1.7l3 5.4v-5.4h1.7v8h-1.7l-3-5.4v5.4h-1.7v-8z" fill="#ffffff" />
      </svg>
    );
  }

  // PowerPoint
  if (title === 'powerpoint' || title === 'microsoft powerpoint' || url.includes('/launch/powerpoint')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <rect x="5.5" y="2" width="16.5" height="20" rx="2" fill="#c43e1c" />
        <circle cx="15.5" cy="11.5" r="5" fill="#f36a43" opacity="0.9" />
        <path d="M15.5 6.5v5h5a5 5 0 0 0-5-5z" fill="#ff8f6b" />
        <rect x="2" y="4.5" width="11" height="15" rx="2" fill="#88280f" />
        <path d="M4.7 7.5h3.2c1.4 0 2.3.8 2.3 2.1 0 1.4-.9 2.2-2.3 2.2h-1.4v3.7h-1.8v-8zm1.8 1.6v2.3h1.3c.5 0 .9-.3.9-.9 0-.6-.4-1.4-.9-1.4h-1.3z" fill="#ffffff" />
      </svg>
    );
  }

  // Google Flow (Official Logo)
  if (url.includes('flow.google.com') || url.includes('labs.google/fx/tools/flow') || title === 'google flow') {
    return (
      <img
        src="https://www.gstatic.com/aitestkitchen/website/flow/favicon/flow_icon_192.png"
        alt="Google Flow"
        className="w-7 h-7 md:w-8 md:h-8 rounded-lg object-contain transition-all group-hover:scale-110 duration-300"
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget;
          const fallback = 'https://icons.duckduckgo.com/ip3/flow.google.com.ico';
          if (target.src !== fallback) {
            target.src = fallback;
          }
        }}
      />
    );
  }

  // Google Store
  if (url.includes('store.google.com')) {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 md:w-8 md:h-8 transition-all group-hover:scale-110 duration-300">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
    );
  }

  // IBM
  if (title === 'ibm' || url.includes('ibm.com')) {
    return (
      <svg viewBox="0 0 1000 401.15" className="w-8 h-8 object-contain transition-all group-hover:scale-110 duration-300" fill="#0f62fe">
        <g>
          <rect y="373.17" width="194.43" height="27.932"/>
          <rect y="319.83" width="194.43" height="27.932"/>
          <rect x="55.468" y="266.54" width="83.399" height="27.932"/>
          <rect x="55.468" y="213.25" width="83.399" height="27.932"/>
          <rect x="55.468" y="159.96" width="83.399" height="27.932"/>
          <rect x="55.468" y="106.58" width="83.399" height="27.932"/>
          <rect y="53.288" width="194.43" height="27.932"/>
          <rect width="194.43" height="27.932"/>
          <path d="m222.17 400.85 207.11 0.297c27.734 0 52.793-10.697 71.513-27.932h-278.62z"/>
          <path d="m222.17 347.76h299.03c5.051-8.617 8.815-18.027 11.094-27.932h-310.12z"/>
          <rect x="277.73" y="266.54" width="83.3" height="27.932"/>
          <path d="m444.43 266.54v27.932h90.927c0-9.608-1.288-19.017-3.764-27.932z"/>
          <path d="m497.92 213.25h-220.19v27.932h243.46c-6.34-10.698-14.165-20.107-23.277-27.932z"/>
          <path d="m277.73 159.96v27.932h220.19c9.311-7.825 17.135-17.235 23.277-27.932z"/>
          <rect x="277.73" y="106.58" width="83.3" height="27.932"/>
          <path d="m444.43 134.51h87.163c2.476-8.914 3.764-18.324 3.764-27.932h-90.927z"/>
          <path d="m521.2 53.288h-299.03v27.932h310.12c-2.575-9.905-6.339-19.314-11.093-27.932z"/>
          <path d="m429.28 0h-207.11v27.932h278.53c-18.621-17.235-43.878-27.932-71.414-27.932z"/>
          <polygon points="555.57 81.22 742.67 81.22 733.06 53.288 555.57 53.288"/>
          <polygon points="555.57 27.932 724.25 27.932 714.64 0 555.57 0"/>
          <polygon points="861.03 401.17 861.03 373.24 1000 373.24 1000 401.17"/>
          <polygon points="861.03 347.76 861.03 319.83 1000 319.83 1000 347.76"/>
          <polygon points="777.73 182.54 769.91 159.96 694.43 159.96 611.03 159.96 611.03 187.89 694.43 187.89 694.43 162.24 703.25 187.89 852.22 187.89 861.03 162.24 861.03 187.89 944.43 187.89 944.43 159.96 861.03 159.96 785.56 159.96"/>
          <polygon points="944.43 106.58 803.98 106.58 794.37 134.51 944.43 134.51"/>
          <polygon points="1000 27.932 1000 0 840.93 0 831.32 27.932"/>
          <polygon points="768.13 373.22 777.73 400.85 787.34 373.22"/>
          <polygon points="749.5 319.83 759.31 347.76 796.16 347.76 806.06 319.83"/>
          <polygon points="730.78 266.54 740.59 294.47 814.88 294.47 824.68 266.54"/>
          <polygon points="721.97 241.18 833.6 241.18 843.11 213.25 712.36 213.25"/>
          <polygon points="611.03 134.51 761.09 134.51 751.49 106.58 611.03 106.58"/>
          <polygon points="1000 53.288 822.4 53.288 812.9 81.22 1000 81.22"/>
          <rect x="555.57" y="373.22" width="138.97" height="27.932"/>
          <rect x="555.57" y="319.83" width="138.97" height="27.932"/>
          <rect x="611.03" y="266.54" width="83.399" height="27.932"/>
          <rect x="611.03" y="213.25" width="83.399" height="27.932"/>
          <rect x="861.03" y="213.25" width="83.399" height="27.932"/>
          <rect x="861.03" y="266.54" width="83.399" height="27.932"/>
        </g>
      </svg>
    );
  }

  // Smart multi-source Favicon & HTML icon resolver fallback
  if (link.url) {
    return <BookmarkFavicon link={link} />;
  }

  return <ExternalLink className="text-indigo-500" size={20} />;
};

export interface QuickLinksProps {
  language?: string;
}

export default function QuickLinks({ language = 'English' }: QuickLinksProps) {
  const [categories, setCategories] = useLocalStorage<Category[]>('GeekTabs-link-categories', DEFAULT_CATEGORIES);

  const hasMigrated = React.useRef(false);

  // Migrate Main to Home and add missing default categories
  React.useEffect(() => {
    if (hasMigrated.current) return;

    let updated = [...categories];
    let changed = false;

    if (updated.length > 0 && updated[0].name === 'Main') {
      updated[0].name = 'Home';
      changed = true;
    }

    const missingDefaults = DEFAULT_CATEGORIES.filter(
      defCat => !updated.some(cat => cat.id === defCat.id || cat.name === defCat.name)
    );

    if (missingDefaults.length > 0) {
      updated = [...updated, ...missingDefaults];
      changed = true;
    }

    // Ensure ms-office category links are updated to include all the new detailed bookmarks and order
    const msOfficeIndex = updated.findIndex(cat => cat.id === 'ms-office');
    if (msOfficeIndex !== -1) {
      const officeCat = updated[msOfficeIndex];
      const hasNewLink = officeCat.links.some(link => link.title.includes('Loop') || link.title.includes('Clipchamp'));
      const defaultMsOffice = DEFAULT_CATEGORIES.find(cat => cat.id === 'ms-office');
      if (!hasNewLink) {
        if (defaultMsOffice) {
          updated[msOfficeIndex] = {
            ...officeCat,
            links: defaultMsOffice.links
          };
          changed = true;
        }
      } else {
        // Ensure any existing links in ms-office starting with "Microsoft " are cleaned up
        let linksChanged = false;
        let cleanedLinks = officeCat.links.map(link => {
          if (link.title.startsWith('Microsoft ')) {
            linksChanged = true;
            return {
              ...link,
              title: link.title.replace(/^Microsoft\s+/, '')
            };
          }
          return link;
        });

        // Reorder first 4 links to Word -> Excel -> OneNote -> PowerPoint if present
        const wordLink = cleanedLinks.find(l => l.title.toLowerCase() === 'word');
        const excelLink = cleanedLinks.find(l => l.title.toLowerCase() === 'excel');
        const oneNoteLink = cleanedLinks.find(l => l.title.toLowerCase() === 'onenote');
        const powerPointLink = cleanedLinks.find(l => l.title.toLowerCase() === 'powerpoint');
        
        if (wordLink && excelLink && oneNoteLink && powerPointLink) {
          const coreIds = new Set([wordLink.id, excelLink.id, oneNoteLink.id, powerPointLink.id]);
          const remainingLinks = cleanedLinks.filter(l => !coreIds.has(l.id));
          const orderedFirstFour = [wordLink, excelLink, oneNoteLink, powerPointLink];
          const isSameOrder = cleanedLinks.slice(0, 4).every((l, i) => l.id === orderedFirstFour[i].id);
          if (!isSameOrder) {
            cleanedLinks = [...orderedFirstFour, ...remainingLinks];
            linksChanged = true;
          }
        }

        if (linksChanged || officeCat.name !== 'Microsoft') {
          updated[msOfficeIndex] = {
            ...officeCat,
            name: 'Microsoft',
            links: cleanedLinks
          };
          changed = true;
        }
      }
      if (hasNewLink === false && officeCat.name !== 'Microsoft' && defaultMsOffice) {
        updated[msOfficeIndex] = {
          ...updated[msOfficeIndex],
          name: 'Microsoft'
        };
        changed = true;
      }
    }

    // Ensure music category exists and has all default music links, and renamed to Music
    const musicIndex = updated.findIndex(cat => cat.id === 'music' || cat.name === '音乐' || cat.name.toLowerCase() === 'music');
    const defaultMusic = DEFAULT_CATEGORIES.find(cat => cat.id === 'music');
    if (defaultMusic) {
      if (musicIndex === -1) {
        const msOfficeIdx = updated.findIndex(cat => cat.id === 'ms-office');
        if (msOfficeIdx !== -1) {
          updated.splice(msOfficeIdx + 1, 0, defaultMusic);
        } else {
          updated.push(defaultMusic);
        }
        changed = true;
      } else {
        const musicCat = updated[musicIndex];
        let nameChanged = false;
        if (musicCat.name !== 'Music') {
          nameChanged = true;
        }

        // Migrate Soundtify URL from soundtify.com to https://soundtify.dpdns.org/
        let linksChanged = false;
        let baseLinks = musicCat.links.map(l => {
          if (l.url.includes('soundtify.com') || (l.title.toLowerCase() === 'soundtify' && !l.url.includes('soundtify.dpdns.org'))) {
            linksChanged = true;
            return {
              ...l,
              url: 'https://soundtify.dpdns.org/'
            };
          }
          return l;
        });

        const existingUrls = new Set(baseLinks.map(l => l.url.toLowerCase().replace(/\/$/, '')));
        const existingTitles = new Set(baseLinks.map(l => l.title.toLowerCase()));
        const missingLinks = defaultMusic.links.filter(
          defLink => !existingUrls.has(defLink.url.toLowerCase().replace(/\/$/, '')) && !existingTitles.has(defLink.title.toLowerCase())
        );
        if (missingLinks.length > 0 || nameChanged || linksChanged) {
          updated[musicIndex] = {
            ...musicCat,
            name: 'Music',
            links: [...baseLinks, ...missingLinks]
          };
          changed = true;
        }
      }
    }

    // Ensure home category links are updated: remove Amazon, Walmart and old defaults, ensure Discovery and PurestWay are present, and order Reddit after TikTok and X.com before LinkedIn
    const homeIndex = updated.findIndex(cat => cat.id === 'default' || cat.name === 'Home');
    if (homeIndex !== -1) {
      const homeCat = updated[homeIndex];
      const defaultHome = DEFAULT_CATEGORIES.find(cat => cat.id === 'default');
      if (defaultHome) {
        const hasAmazonOrWalmart = homeCat.links.some(
          link => link.title.toLowerCase() === 'amazon' || link.title.toLowerCase() === 'walmart'
        );
        const hasOldDefaults = homeCat.links.some(
          link => link.title === 'YouTube' || link.title === 'GitHub' || link.title === 'Gmail'
        );
        let baseLinks = homeCat.links.filter(
          l => l.title.toLowerCase() !== 'amazon' &&
               l.title.toLowerCase() !== 'walmart' &&
               l.title !== 'YouTube' &&
               l.title !== 'GitHub' &&
               l.title !== 'Gmail'
        );
        const existingUrls = new Set(baseLinks.map(l => l.url.toLowerCase().replace(/\/$/, '')));
        const existingTitles = new Set(baseLinks.map(l => l.title.toLowerCase()));
        const missingLinks = defaultHome.links.filter(
          defLink => !existingUrls.has(defLink.url.toLowerCase().replace(/\/$/, '')) && !existingTitles.has(defLink.title.toLowerCase())
        );

        let mergedHomeLinks = [...baseLinks, ...missingLinks];
        let homeOrderChanged = false;

        const isDomain = (url: string, domain: string) => {
          try {
            const host = new URL(url.startsWith('http') ? url : `https://${url}`).hostname.toLowerCase();
            return host === domain || host === `www.${domain}`;
          } catch {
            return false;
          }
        };

        const redditIdx = mergedHomeLinks.findIndex(
          l => l.id === '1' || l.title.toLowerCase() === 'reddit' || isDomain(l.url, 'reddit.com')
        );
        const tiktokIdx = mergedHomeLinks.findIndex(
          l => l.id === 'h5' || l.title.toLowerCase() === 'tiktok' || isDomain(l.url, 'tiktok.com')
        );
        if (redditIdx !== -1 && tiktokIdx !== -1 && redditIdx !== tiktokIdx + 1) {
          const [redditItem] = mergedHomeLinks.splice(redditIdx, 1);
          const newTiktokIdx = mergedHomeLinks.findIndex(
            l => l.id === 'h5' || l.title.toLowerCase() === 'tiktok' || isDomain(l.url, 'tiktok.com')
          );
          mergedHomeLinks.splice(newTiktokIdx + 1, 0, redditItem);
          homeOrderChanged = true;
        }

        const xIdx = mergedHomeLinks.findIndex(
          l => l.id === 'h11' || isDomain(l.url, 'x.com') || l.title.toLowerCase() === 'x (twitter)'
        );
        const linkedinIdx = mergedHomeLinks.findIndex(
          l => l.id === 'h6' || l.title.toLowerCase() === 'linkedin' || isDomain(l.url, 'linkedin.com')
        );
        if (xIdx !== -1 && linkedinIdx !== -1 && xIdx !== linkedinIdx - 1) {
          const [xItem] = mergedHomeLinks.splice(xIdx, 1);
          const newLinkedinIdx = mergedHomeLinks.findIndex(
            l => l.id === 'h6' || l.title.toLowerCase() === 'linkedin' || isDomain(l.url, 'linkedin.com')
          );
          mergedHomeLinks.splice(newLinkedinIdx, 0, xItem);
          homeOrderChanged = true;
        }

        if (missingLinks.length > 0 || hasAmazonOrWalmart || hasOldDefaults || homeOrderChanged) {
          updated[homeIndex] = {
            ...homeCat,
            links: mergedHomeLinks
          };
          changed = true;
        }
      }
    }

    // Ensure my-folders category is renamed to "AI Apps" and populated with default AI apps if missing
    const myFoldersIndex = updated.findIndex(cat => cat.id === 'my-folders');
    if (myFoldersIndex !== -1) {
      const foldersCat = updated[myFoldersIndex];
      let folderChanged = false;
      let newName = foldersCat.name;
      if (foldersCat.name === 'My Folders' || foldersCat.name !== 'AI Apps') {
        newName = 'AI Apps';
        folderChanged = true;
      }
      const hasAiApps = foldersCat.links.some(link => link.title === 'ChatGPT' || link.title === 'Gemini');
      let newLinks = foldersCat.links;
      if (!hasAiApps || foldersCat.links.length === 0) {
        const defaultMyFolders = DEFAULT_CATEGORIES.find(cat => cat.id === 'my-folders');
        if (defaultMyFolders) {
          newLinks = defaultMyFolders.links;
          folderChanged = true;
        }
      } else {
        // Explicitly check and update Zhipu AI's URL if it's pointing to the old one
        const updatedLinks = newLinks.map(link => {
          if (link.title === 'Zhipu AI' && link.url === 'https://chatglm.cn') {
            folderChanged = true;
            return { ...link, url: 'https://chat.z.ai/' };
          }
          return link;
        });
        if (folderChanged) {
          newLinks = updatedLinks;
        }
      }
      if (folderChanged) {
        updated[myFoldersIndex] = {
          ...foldersCat,
          name: newName,
          links: newLinks
        };
        changed = true;
      }
    }

    // Ensure google-apps category links are updated to include all the new Google Apps
    const googleAppsIndex = updated.findIndex(cat => cat.id === 'google-apps');
    if (googleAppsIndex !== -1) {
      const googleCat = updated[googleAppsIndex];
      const hasNewLink = googleCat.links.some(link => link.title === 'Sheets' || link.title === 'Voice' || link.title === 'Meet');
      const hasNewShopping = googleCat.links.some(link => link.title === 'Shopping' || link.title === 'One');
      if (!hasNewLink || !hasNewShopping) {
        const defaultGoogleApps = DEFAULT_CATEGORIES.find(cat => cat.id === 'google-apps');
        if (defaultGoogleApps) {
          updated[googleAppsIndex] = {
            ...googleCat,
            name: 'Google',
            links: defaultGoogleApps.links
          };
          changed = true;
        }
      } else {
        // Remove Jamboard, Hangouts, and Domains explicitly
        let filteredLinks = googleCat.links.filter(link => {
          const cleanTitle = link.title.replace(/^Google\s+/, '').toLowerCase();
          const cleanUrl = link.url.toLowerCase();
          return cleanTitle !== 'jamboard' && !cleanUrl.includes('jamboard') && 
                 cleanTitle !== 'hangouts' && !cleanUrl.includes('hangouts') &&
                 cleanTitle !== 'domains' && !cleanUrl.includes('domains.google');
        });

        // Sync with any newly added defaults that might be missing
        const defaultGoogleApps = DEFAULT_CATEGORIES.find(cat => cat.id === 'google-apps');
        if (defaultGoogleApps) {
          defaultGoogleApps.links.forEach(defLink => {
            const hasLink = filteredLinks.some(l => {
              const cleanLTitle = l.title.replace(/^Google\s+/, '').toLowerCase();
              const cleanDefTitle = defLink.title.replace(/^Google\s+/, '').toLowerCase();
              const cleanLUrl = l.url.replace(/\/$/, '').toLowerCase();
              const cleanDefUrl = defLink.url.replace(/\/$/, '').toLowerCase();
              return cleanLTitle === cleanDefTitle || cleanLUrl === cleanDefUrl;
            });
            if (!hasLink) {
              filteredLinks.push(defLink);
            }
          });
        }

        const seenUrls = new Set<string>();
        const seenTitles = new Set<string>();
        const uniqueLinks = filteredLinks.filter(link => {
          const cleanTitle = link.title.replace(/^Google\s+/, '').toLowerCase();
          const cleanUrl = link.url.replace(/\/$/, '').toLowerCase();
          if (seenUrls.has(cleanUrl) || seenTitles.has(cleanTitle)) {
            return false;
          }
          seenUrls.add(cleanUrl);
          seenTitles.add(cleanTitle);
          return true;
        });
        
        let linksChanged = googleCat.links.length !== uniqueLinks.length;
        const cleanedLinks = uniqueLinks.map(link => {
          let updatedLink = { ...link };
          let titleModified = false;
          if (updatedLink.title.startsWith('Google ')) {
            updatedLink.title = updatedLink.title.replace(/^Google\s+/, '');
            titleModified = true;
          }
          if ((updatedLink.title === 'Collections' || updatedLink.url.includes('google.com/save')) && updatedLink.title !== 'Saved') {
            updatedLink.title = 'Saved';
            titleModified = true;
          }
          if (titleModified) {
            linksChanged = true;
          }
          return updatedLink;
        });

        if (linksChanged || googleCat.name !== 'Google') {
          updated[googleAppsIndex] = {
            ...googleCat,
            name: 'Google',
            links: cleanedLinks
          };
          changed = true;
        }
      }
    }

    // Ensure shopping category exists and has all 33 default shopping links
    const shoppingIndex = updated.findIndex(cat => cat.id === 'shopping' || cat.name.toLowerCase() === 'shopping');
    const defaultShopping = DEFAULT_CATEGORIES.find(cat => cat.id === 'shopping');
    if (defaultShopping) {
      if (shoppingIndex === -1) {
        const toolsIdx = updated.findIndex(cat => cat.id === 'tools');
        if (toolsIdx !== -1) {
          updated.splice(toolsIdx, 0, defaultShopping);
        } else {
          updated.push(defaultShopping);
        }
        changed = true;
      } else {
        const shoppingCat = updated[shoppingIndex];
        const existingUrls = new Set(shoppingCat.links.map(l => l.url.toLowerCase()));
        const existingTitles = new Set(shoppingCat.links.map(l => l.title.toLowerCase()));
        const missingLinks = defaultShopping.links.filter(
          defLink => !existingUrls.has(defLink.url.toLowerCase()) && !existingTitles.has(defLink.title.toLowerCase())
        );
        if (missingLinks.length > 0) {
          updated[shoppingIndex] = {
            ...shoppingCat,
            links: [...shoppingCat.links, ...missingLinks]
          };
          changed = true;
        }
      }
    }

    // Ensure travel category exists and has all default travel links
    const travelIndex = updated.findIndex(cat => cat.id === 'travel' || cat.name.toLowerCase() === 'travel');
    const defaultTravel = DEFAULT_CATEGORIES.find(cat => cat.id === 'travel');
    if (defaultTravel) {
      if (travelIndex === -1) {
        const toolsIdx = updated.findIndex(cat => cat.id === 'tools');
        if (toolsIdx !== -1) {
          updated.splice(toolsIdx, 0, defaultTravel);
        } else {
          updated.push(defaultTravel);
        }
        changed = true;
      } else {
        const travelCat = updated[travelIndex];
        let travelLinksChanged = false;
        
        // Remove Hotellook if present and rename Trip.com (Ctrip) -> Trip.com
        let cleanedLinks = travelCat.links.filter(l => {
          const isHotellook = l.title.toLowerCase().includes('hotellook') || l.url.toLowerCase().includes('hotellook');
          if (isHotellook) travelLinksChanged = true;
          return !isHotellook;
        }).map(l => {
          if (l.title === 'Trip.com (Ctrip)') {
            travelLinksChanged = true;
            return { ...l, title: 'Trip.com' };
          }
          return l;
        });

        const existingUrls = new Set(cleanedLinks.map(l => l.url.toLowerCase()));
        const existingTitles = new Set(cleanedLinks.map(l => l.title.toLowerCase()));
        const missingLinks = defaultTravel.links.filter(
          defLink => !existingUrls.has(defLink.url.toLowerCase()) && !existingTitles.has(defLink.title.toLowerCase())
        );
        if (missingLinks.length > 0) {
          cleanedLinks = [...cleanedLinks, ...missingLinks];
          travelLinksChanged = true;
        }

        if (travelLinksChanged) {
          updated[travelIndex] = {
            ...travelCat,
            links: cleanedLinks
          };
          changed = true;
        }
      }
    }

    // Ensure tech category exists and has all default tech links, and renamed to Technology
    const techIndex = updated.findIndex(cat => cat.id === 'tech' || cat.name.toLowerCase() === 'tech' || cat.name.toLowerCase() === 'technology');
    const defaultTech = DEFAULT_CATEGORIES.find(cat => cat.id === 'tech');
    if (defaultTech) {
      if (techIndex === -1) {
        const toolsIdx = updated.findIndex(cat => cat.id === 'tools');
        if (toolsIdx !== -1) {
          updated.splice(toolsIdx, 0, defaultTech);
        } else {
          updated.push(defaultTech);
        }
        changed = true;
      } else {
        const techCat = updated[techIndex];
        let nameChanged = false;
        if (techCat.name !== 'Technology') {
          nameChanged = true;
        }
        const existingUrls = new Set(techCat.links.map(l => l.url.toLowerCase()));
        const existingTitles = new Set(techCat.links.map(l => l.title.toLowerCase()));
        const missingLinks = defaultTech.links.filter(
          defLink => !existingUrls.has(defLink.url.toLowerCase()) && !existingTitles.has(defLink.title.toLowerCase())
        );
        let nextTechLinks = [...techCat.links, ...missingLinks];
        const hpIdx = nextTechLinks.findIndex(l => l.id === 'tech7' || l.title.toLowerCase() === 'hp');
        const intelIdx = nextTechLinks.findIndex(l => l.id === 'tech8' || l.title.toLowerCase() === 'intel');
        let orderSwapped = false;
        if (hpIdx !== -1 && intelIdx !== -1 && hpIdx < intelIdx) {
          const temp = nextTechLinks[hpIdx];
          nextTechLinks[hpIdx] = nextTechLinks[intelIdx];
          nextTechLinks[intelIdx] = temp;
          orderSwapped = true;
        }
        if (missingLinks.length > 0 || nameChanged || orderSwapped) {
          updated[techIndex] = {
            ...techCat,
            name: 'Technology',
            links: nextTechLinks
          };
          changed = true;
        }
      }
    }

    // Ensure tools category exists and has all default tools links (including Clideo, RecordCast, Apowersoft)
    const toolsIndex = updated.findIndex(cat => cat.id === 'tools' || cat.name.toLowerCase() === 'tools');
    const defaultTools = DEFAULT_CATEGORIES.find(cat => cat.id === 'tools');
    if (defaultTools) {
      if (toolsIndex === -1) {
        updated.push(defaultTools);
        changed = true;
      } else {
        const toolsCat = updated[toolsIndex];
        const existingUrls = new Set(toolsCat.links.map(l => l.url.toLowerCase().replace(/\/$/, '')));
        const existingTitles = new Set(toolsCat.links.map(l => l.title.toLowerCase()));
        const missingLinks = defaultTools.links.filter(
          defLink => !existingUrls.has(defLink.url.toLowerCase().replace(/\/$/, '')) && !existingTitles.has(defLink.title.toLowerCase())
        );
        if (missingLinks.length > 0) {
          updated[toolsIndex] = {
            ...toolsCat,
            links: [...toolsCat.links, ...missingLinks]
          };
          changed = true;
        }
      }
    }

    // Universal sync: ensure all default categories contain their full canonical default bookmarks
    DEFAULT_CATEGORIES.forEach(defCat => {
      const catIdx = updated.findIndex(c => c.id === defCat.id || c.name.toLowerCase() === defCat.name.toLowerCase());
      if (catIdx !== -1) {
        const cat = updated[catIdx];
        const existingUrls = new Set(cat.links.map(l => l.url.toLowerCase().replace(/\/$/, '')));
        const existingTitles = new Set(cat.links.map(l => l.title.toLowerCase()));
        const missing = defCat.links.filter(
          dl => !existingUrls.has(dl.url.toLowerCase().replace(/\/$/, '')) && !existingTitles.has(dl.title.toLowerCase())
        );
        if (missing.length > 0) {
          updated[catIdx] = {
            ...cat,
            links: [...cat.links, ...missing]
          };
          changed = true;
        }
      }
    });

    // Ensure AI Apps category is positioned between Home and Google
    const currentHomeIdx = updated.findIndex(cat => cat.id === 'default' || cat.name === 'Home');
    const currentAiIdx = updated.findIndex(cat => cat.id === 'my-folders' || cat.name.toLowerCase() === 'ai apps');
    const currentGoogleIdx = updated.findIndex(cat => cat.id === 'google-apps' || cat.name === 'Google' || cat.name === 'Google Apps');
    if (currentAiIdx !== -1) {
      let needsMove = false;
      if (currentHomeIdx !== -1 && currentGoogleIdx !== -1 && currentHomeIdx < currentGoogleIdx) {
        if (currentAiIdx !== currentHomeIdx + 1) {
          needsMove = true;
        }
      } else if (currentHomeIdx !== -1 && currentAiIdx !== currentHomeIdx + 1) {
        needsMove = true;
      } else if (currentGoogleIdx !== -1 && currentAiIdx !== currentGoogleIdx - 1) {
        needsMove = true;
      }

      if (needsMove) {
        const [aiCat] = updated.splice(currentAiIdx, 1);
        const newHomeIdx = updated.findIndex(cat => cat.id === 'default' || cat.name === 'Home');
        const newGoogleIdx = updated.findIndex(cat => cat.id === 'google-apps' || cat.name === 'Google' || cat.name === 'Google Apps');
        if (newHomeIdx !== -1) {
          updated.splice(newHomeIdx + 1, 0, aiCat);
        } else if (newGoogleIdx !== -1) {
          updated.splice(newGoogleIdx, 0, aiCat);
        } else {
          updated.unshift(aiCat);
        }
        changed = true;
      }
    }

    // Ensure Technology category is positioned after Microsoft (between Microsoft and Tools)
    const currentMsOfficeIdx = updated.findIndex(cat => cat.id === 'ms-office' || cat.name.toLowerCase() === 'microsoft' || cat.name.toLowerCase() === 'microsoft office');
    const currentTechIdx = updated.findIndex(cat => cat.id === 'tech' || cat.name.toLowerCase() === 'technology');
    if (currentTechIdx !== -1 && currentMsOfficeIdx !== -1 && currentTechIdx !== currentMsOfficeIdx + 1) {
      const [techCat] = updated.splice(currentTechIdx, 1);
      const newMsOfficeIdx = updated.findIndex(cat => cat.id === 'ms-office' || cat.name.toLowerCase() === 'microsoft' || cat.name.toLowerCase() === 'microsoft office');
      if (newMsOfficeIdx !== -1) {
        updated.splice(newMsOfficeIdx + 1, 0, techCat);
      } else {
        updated.push(techCat);
      }
      changed = true;
    }

    // Ensure Finance category removes WeBank/Bridgewater, includes Santander Bank between Citibank & Wells Fargo, and orders UBS/BlackRock, ING, Kraken/Binance
    const currentFinanceIdxForLinks = updated.findIndex(cat => cat.id === 'finance' || cat.name.toLowerCase() === 'finance');
    if (currentFinanceIdxForLinks !== -1) {
      const finCat = updated[currentFinanceIdxForLinks];
      let nextFinLinks = finCat.links.filter(
        l =>
          l.id !== 'fin6' &&
          l.id !== 'fin25' &&
          l.title.toLowerCase() !== 'bridgewater' &&
          l.title.toLowerCase() !== 'webank'
      );
      let finChanged = nextFinLinks.length !== finCat.links.length;

      // Ensure Santander Bank is placed between Citibank and Wells Fargo
      const existingSantanderIdx = nextFinLinks.findIndex(
        l => l.id === 'fin42' || l.title.toLowerCase().includes('santander')
      );
      const citiIdx = nextFinLinks.findIndex(l => l.title.toLowerCase() === 'citibank');
      if (existingSantanderIdx === -1) {
        const santanderLink: Link = {
          id: 'fin42',
          title: 'Santander Bank',
          url: 'https://www.santanderbank.com',
          description: 'Retail and commercial banking, checking, savings, and loans.'
        };
        const wellsIdx = nextFinLinks.findIndex(l => l.title.toLowerCase() === 'wells fargo');
        if (citiIdx !== -1) {
          nextFinLinks.splice(citiIdx + 1, 0, santanderLink);
        } else if (wellsIdx !== -1) {
          nextFinLinks.splice(wellsIdx, 0, santanderLink);
        } else {
          nextFinLinks.push(santanderLink);
        }
        finChanged = true;
      } else if (citiIdx !== -1 && existingSantanderIdx !== citiIdx + 1) {
        const [santanderLink] = nextFinLinks.splice(existingSantanderIdx, 1);
        const newCitiIdx = nextFinLinks.findIndex(l => l.title.toLowerCase() === 'citibank');
        nextFinLinks.splice(newCitiIdx + 1, 0, santanderLink);
        finChanged = true;
      }

      // Switch BlackRock and UBS if BlackRock comes before UBS
      const blackRockIdx = nextFinLinks.findIndex(l => l.id === 'fin3' || l.title.toLowerCase() === 'blackrock');
      const ubsIdx = nextFinLinks.findIndex(l => l.id === 'fin5' || l.title.toLowerCase() === 'ubs');
      if (blackRockIdx !== -1 && ubsIdx !== -1 && blackRockIdx < ubsIdx) {
        const temp = nextFinLinks[blackRockIdx];
        nextFinLinks[blackRockIdx] = nextFinLinks[ubsIdx];
        nextFinLinks[ubsIdx] = temp;
        finChanged = true;
      }

      // Switch Fidelity and BlackRock if Fidelity comes before BlackRock
      const fidelityIdx = nextFinLinks.findIndex(l => l.id === 'fin4' || l.title.toLowerCase() === 'fidelity');
      const blackRockIdxAfter = nextFinLinks.findIndex(l => l.id === 'fin3' || l.title.toLowerCase() === 'blackrock');
      if (fidelityIdx !== -1 && blackRockIdxAfter !== -1 && fidelityIdx < blackRockIdxAfter) {
        const temp = nextFinLinks[fidelityIdx];
        nextFinLinks[fidelityIdx] = nextFinLinks[blackRockIdxAfter];
        nextFinLinks[blackRockIdxAfter] = temp;
        finChanged = true;
      }

      // Switch Morgan Stanley and PIMCO if Morgan Stanley comes before PIMCO
      const morganIdx = nextFinLinks.findIndex(l => l.id === 'fin8' || l.title.toLowerCase() === 'morgan stanley');
      const pimcoIdx = nextFinLinks.findIndex(l => l.id === 'fin9' || l.title.toLowerCase() === 'pimco');
      if (morganIdx !== -1 && pimcoIdx !== -1 && morganIdx < pimcoIdx) {
        const temp = nextFinLinks[morganIdx];
        nextFinLinks[morganIdx] = nextFinLinks[pimcoIdx];
        nextFinLinks[pimcoIdx] = temp;
        finChanged = true;
      }

      // Move ING between Ally Bank and Revolut
      const allyIdx = nextFinLinks.findIndex(l => l.id === 'fin22' || l.title.toLowerCase() === 'ally bank');
      const ingIdx = nextFinLinks.findIndex(l => l.id === 'fin24' || l.title.toLowerCase() === 'ing');
      if (allyIdx !== -1 && ingIdx !== -1 && ingIdx !== allyIdx + 1) {
        const [ingLink] = nextFinLinks.splice(ingIdx, 1);
        const newAllyIdx = nextFinLinks.findIndex(l => l.id === 'fin22' || l.title.toLowerCase() === 'ally bank');
        nextFinLinks.splice(newAllyIdx + 1, 0, ingLink);
        finChanged = true;
      }

      // Switch Binance and Kraken if Binance comes before Kraken
      const binanceIdx = nextFinLinks.findIndex(l => l.id === 'fin32' || l.title.toLowerCase() === 'binance');
      const krakenIdx = nextFinLinks.findIndex(l => l.id === 'fin33' || l.title.toLowerCase() === 'kraken');
      if (binanceIdx !== -1 && krakenIdx !== -1 && binanceIdx < krakenIdx) {
        const temp = nextFinLinks[binanceIdx];
        nextFinLinks[binanceIdx] = nextFinLinks[krakenIdx];
        nextFinLinks[krakenIdx] = temp;
        finChanged = true;
      }

      // Switch Crypto.com and OKX if Crypto.com comes before OKX
      const cryptoComIdx = nextFinLinks.findIndex(l => l.id === 'fin34' || l.title.toLowerCase() === 'crypto.com');
      const okxIdx = nextFinLinks.findIndex(l => l.id === 'fin37' || l.title.toLowerCase() === 'okx');
      if (cryptoComIdx !== -1 && okxIdx !== -1 && cryptoComIdx < okxIdx) {
        const temp = nextFinLinks[cryptoComIdx];
        nextFinLinks[cryptoComIdx] = nextFinLinks[okxIdx];
        nextFinLinks[okxIdx] = temp;
        finChanged = true;
      }

      if (finChanged) {
        updated[currentFinanceIdxForLinks] = {
          ...finCat,
          links: nextFinLinks
        };
        changed = true;
      }
    }

    // Switch Shopping and Travel categories if Shopping currently appears before Travel
    const currentShopIdx = updated.findIndex(cat => cat.id === 'shopping' || cat.name.toLowerCase() === 'shopping');
    const currentTravIdx = updated.findIndex(cat => cat.id === 'travel' || cat.name.toLowerCase() === 'travel');
    if (currentShopIdx !== -1 && currentTravIdx !== -1 && currentShopIdx < currentTravIdx) {
      const tempCat = updated[currentShopIdx];
      updated[currentShopIdx] = updated[currentTravIdx];
      updated[currentTravIdx] = tempCat;
      changed = true;
    }

    // Ensure Finance category is positioned immediately before Travel (after Music)
    const currentFinanceIdx = updated.findIndex(cat => cat.id === 'finance' || cat.name.toLowerCase() === 'finance');
    const currentTravelAfterSwapIdx = updated.findIndex(cat => cat.id === 'travel' || cat.name.toLowerCase() === 'travel');
    if (currentFinanceIdx !== -1 && currentTravelAfterSwapIdx !== -1 && currentFinanceIdx !== currentTravelAfterSwapIdx - 1) {
      const [financeCat] = updated.splice(currentFinanceIdx, 1);
      const newTravelIdx = updated.findIndex(cat => cat.id === 'travel' || cat.name.toLowerCase() === 'travel');
      if (newTravelIdx !== -1) {
        updated.splice(newTravelIdx, 0, financeCat);
      } else {
        updated.push(financeCat);
      }
      changed = true;
    }

    if (changed) {
      setCategories(updated);
    }
    hasMigrated.current = true;
  }, [categories, setCategories]);

  const [activeCategoryId, setActiveCategoryId] = useState(categories[0]?.id || 'default');
  const [showAdd, setShowAdd] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategoryName, setEditCategoryName] = useState('');
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editLinkTitle, setEditLinkTitle] = useState('');
  const [editLinkUrl, setEditLinkUrl] = useState('');
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const cardsGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedLinkId(null);
  }, [activeCategoryId]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (cardsGridRef.current && !cardsGridRef.current.contains(e.target as Node)) {
        setSelectedLinkId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const hiddenMeasureRef = useRef<HTMLDivElement>(null);
  const [standardCategoryWidth, setStandardCategoryWidth] = useState<number>(180);
  const [isTabletOrDesktop, setIsTabletOrDesktop] = useState<boolean>(() => 
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );

  useEffect(() => {
    const handleResize = () => {
      setIsTabletOrDesktop(window.innerWidth >= 640);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const extraT = LINKS_EXTRA_T[language] || LINKS_EXTRA_T.English;

  useEffect(() => {
    if (!hiddenMeasureRef.current) return;
    const children = Array.from(hiddenMeasureRef.current.children) as HTMLElement[];
    let maxW = 180;
    children.forEach((el) => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > maxW) maxW = w;
    });
    setStandardCategoryWidth(maxW);
  }, [categories, language]);

  const activeCategory = categories.find(c => c.id === activeCategoryId) || categories[0];

  const addLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = newTitle.trim();
    const trimmedUrl = newUrl.trim();
    if (!trimmedTitle || !trimmedUrl) return;
    const normalizedUrl = sanitizeHttpUrl(trimmedUrl, true);
    if (!normalizedUrl) return;
    const link: Link = {
      id: Date.now().toString(),
      title: trimmedTitle,
      url: normalizedUrl,
    };

    void resolveBookmarkFavicon(normalizedUrl);

    setCategories(categories.map(c => 
      c.id === activeCategoryId 
        ? { ...c, links: [...c.links, link] }
        : c
    ));
    
    setNewTitle('');
    setNewUrl('');
    setShowAdd(false);
  };

  const openEditLink = (link: Link) => {
    setEditingLinkId(link.id);
    setEditLinkTitle(link.title);
    setEditLinkUrl(link.url);
  };

  const saveLinkEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = editLinkTitle.trim();
    const trimmedUrl = editLinkUrl.trim();
    if (!editingLinkId || !trimmedTitle || !trimmedUrl) return;
    const normalizedUrl = sanitizeHttpUrl(trimmedUrl, true);
    if (!normalizedUrl) return;

    void resolveBookmarkFavicon(normalizedUrl);

    setCategories(categories.map(c =>
      c.id === activeCategoryId
        ? {
            ...c,
            links: c.links.map(l =>
              l.id === editingLinkId
                ? { ...l, title: trimmedTitle, url: normalizedUrl }
                : l
            ),
          }
        : c
    ));
    setEditingLinkId(null);
  };

  const removeLink = (id: string) => {
    setCategories(categories.map(c => 
      c.id === activeCategoryId 
        ? { ...c, links: c.links.filter(l => l.id !== id) }
        : c
    ));
    setEditingLinkId(null);
  };

  const addCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName || categories.length >= 15) return;
    const newCat: Category = {
      id: Date.now().toString(),
      name: newCategoryName,
      links: []
    };
    setCategories([...categories, newCat]);
    setActiveCategoryId(newCat.id);
    setNewCategoryName('');
    setShowAddCategory(false);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setEditCategoryName(getCategoryDisplayName(cat, language));
  };

  const saveCategoryEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = editCategoryName.trim();
    if (!editingCategoryId || !trimmedName) return;
    setCategories(categories.map(c =>
      c.id === editingCategoryId ? { ...c, name: trimmedName } : c
    ));
    setEditingCategoryId(null);
  };

  const removeCategory = (id: string) => {
    if (categories.length <= 1) return;
    const newCats = categories.filter(c => c.id !== id);
    setCategories(newCats);
    if (activeCategoryId === id) {
      setActiveCategoryId(newCats[0].id);
    }
    setEditingCategoryId(null);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto">
      {/* Hidden element to measure natural width of the longest category text */}
      <div
        ref={hiddenMeasureRef}
        className="absolute invisible -left-[9999px] top-0 pointer-events-none flex flex-col"
        aria-hidden="true"
      >
        {categories.map((cat) => (
          <div
            key={`measure-${cat.id}`}
            className="pl-4 pr-10 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap"
          >
            {getCategoryDisplayName(cat, language)}
          </div>
        ))}
        <div className="pl-4 pr-10 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap">
          Microsoft
        </div>
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center sm:items-center gap-2 w-full mb-8 sm:mb-10 lg:mb-12">
        <AnimatePresence>
          {categories.map((cat) => {
            const catDisplayName = getCategoryDisplayName(cat, language);
            const isCatActive = activeCategoryId === cat.id;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="relative group/cat w-full sm:w-auto shrink-0"
              >
                <button
                  onClick={() => setActiveCategoryId(cat.id)}
                  style={isTabletOrDesktop ? { width: `${standardCategoryWidth}px`, height: '40px' } : undefined}
                  className={`bookmark-cat-pill w-full min-h-[40px] h-[40px] ${
                    isCatActive ? 'pl-3 pr-9 sm:pl-4 sm:pr-9' : 'px-3 sm:px-4'
                  } rounded-lg text-xs font-medium transition-colors flex items-center justify-center text-center cursor-pointer select-none ${
                    isCatActive
                      ? 'bg-indigo-500 hover:bg-indigo-600 text-white !text-white border border-indigo-500'
                      : 'bg-white dark:bg-[#1e212b] text-slate-700 dark:text-slate-200 border border-black/10 dark:border-white/10 hover:border-indigo-500/45'
                  }`}
                  title={catDisplayName}
                >
                  <span className="truncate whitespace-nowrap px-1">{catDisplayName}</span>
                </button>
                {isCatActive && (
                  <button
                    onClick={(e) => { e.stopPropagation(); openEditCategory(cat); }}
                    className="bookmark-cat-delete-btn absolute top-1/2 -translate-y-1/2 right-2 w-6 h-6 bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 rounded-md flex items-center justify-center transition-colors cursor-pointer z-10"
                    aria-label={`${extraT.editOrDelete} ${catDisplayName}`}
                  >
                    <X size={11} />
                  </button>
                )}
              </motion.div>
            );
          })}
          {categories.length < 15 && (
            <div className="w-full sm:w-auto flex justify-center shrink-0">
              <button
                onClick={() => setShowAddCategory(true)}
                style={isTabletOrDesktop ? { width: `${standardCategoryWidth}px`, height: '40px' } : undefined}
                className="bookmark-cat-pill bookmark-add-cat-btn w-full min-h-[40px] h-[40px] px-4 rounded-lg border border-dashed border-black/20 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors bg-white dark:bg-[#1e212b] flex items-center justify-center shrink-0 cursor-pointer select-none"
                title={extraT.addCategory}
                aria-label={extraT.addCategory}
              >
                <Plus size={16} />
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div
        ref={cardsGridRef}
        className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5 lg:gap-4 w-full max-w-6xl mx-auto lg:h-[784px] lg:min-h-[784px] lg:max-h-[784px] lg:grid-rows-[repeat(10,64px)] lg:auto-rows-[64px] lg:content-start ${
          (activeCategory?.links.length || 0) >= 50 ? 'lg:overflow-y-auto lg:pr-1 custom-scrollbar' : 'lg:overflow-visible'
        }`}
      >
        <AnimatePresence mode="popLayout">
          {activeCategory?.links.map((link) => {
            const isLinkSelected = selectedLinkId === link.id;
            return (
              <motion.div
                key={link.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                layout
                className="group relative w-full"
              >
                <a
                  href={sanitizeHttpUrl(link.url, true) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setSelectedLinkId(link.id)}
                  onFocus={() => setSelectedLinkId(link.id)}
                  title={link.description || link.title}
                  className="bookmark-webcard w-full min-h-[68px] lg:h-16 flex items-center gap-2.5 sm:gap-3 lg:gap-3.5 px-3 sm:px-3.5 lg:px-4 py-2 lg:py-0 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#1e212b] hover:border-indigo-500/45 transition-colors duration-150 overflow-hidden"
                >
                  <div className="flex items-center justify-center shrink-0 w-8 h-8 lg:w-9 lg:h-9">
                    {renderBookmarkBrandIcon(link)}
                  </div>
                  <span 
                    className="bookmark-link-title font-medium text-[13px] sm:text-sm truncate text-left flex-1 select-none"
                  >
                    {link.title}
                  </span>
                </a>
                <button
                  onClick={(e) => { e.stopPropagation(); e.preventDefault(); openEditLink(link); }}
                  className={`absolute top-1.5 right-1.5 w-7 h-7 lg:w-5 lg:h-5 bg-black/10 hover:bg-red-600 hover:text-white rounded-md flex items-center justify-center transition-colors dark:text-white/60 z-10 cursor-pointer ${
                    isLinkSelected
                      ? 'opacity-100 pointer-events-auto'
                      : 'opacity-0 pointer-events-none [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto'
                  }`}
                  aria-label={`${extraT.editOrDelete} ${link.title}`}
                >
                  <X size={12} className="lg:w-2.5 lg:h-2.5" />
                </button>
              </motion.div>
            );
          })}

          <div className="group relative w-full">
            <motion.button
              onClick={() => setShowAdd(true)}
              className="bookmark-webcard w-full min-h-[68px] lg:h-16 flex items-center gap-2.5 sm:gap-3 lg:gap-3.5 px-3 sm:px-3.5 lg:px-4 py-2 lg:py-0 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#1e212b] hover:border-indigo-500/45 transition-colors duration-150 overflow-hidden text-left cursor-pointer"
            >
              <div className="flex items-center justify-center shrink-0 w-8 h-8 lg:w-9 lg:h-9">
                <Plus size={20} className="text-indigo-500 dark:text-indigo-400" />
              </div>
              <span 
                className="bookmark-link-title font-medium text-[13px] sm:text-sm truncate text-left flex-1 select-none"
              >
                {LINKS_T[language]?.addBookmark || LINKS_T.English.addBookmark}
              </span>
            </motion.button>
          </div>
        </AnimatePresence>
      </div>

      {/* Add Link Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/45" onClick={() => setShowAdd(false)} />
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="bookmark-modal relative z-10 p-6 sm:p-8 rounded-2xl w-full max-w-md border border-black/10 dark:border-white/10 shadow-lg GeekTabs-card"
          >
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white mb-1">
              {LINKS_T[language]?.addBookmark || LINKS_T.English.addBookmark}
            </h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
              {LINKS_T[language]?.saveTo || LINKS_T.English.saveTo} {getCategoryDisplayName(activeCategory, language)}
            </p>
            <form onSubmit={addLink} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {LINKS_T[language]?.titleLabel || LINKS_T.English.titleLabel}
                </label>
                <input
                  autoFocus
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-colors"
                  placeholder={LINKS_T[language]?.placeholderTitle || LINKS_T.English.placeholderTitle}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {LINKS_T[language]?.urlLabel || LINKS_T.English.urlLabel}
                </label>
                <input
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-colors"
                  placeholder={LINKS_T[language]?.placeholderUrl || LINKS_T.English.placeholderUrl}
                />
              </div>
              <div className="flex gap-3 pt-2 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 min-h-[42px] px-4 py-2.5 bg-black/5 dark:bg-white/5 word-color rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors font-medium cursor-pointer"
                >
                  {LINKS_T[language]?.cancel || LINKS_T.English.cancel}
                </button>
                <button
                  type="submit"
                  style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                  className="official-primary-btn flex-1 min-h-[42px] px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white !text-white rounded-lg font-medium transition-colors cursor-pointer"
                >
                  {LINKS_T[language]?.addBookmark || LINKS_T.English.addBookmark}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Category Modal */}
      {showAddCategory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/45" onClick={() => setShowAddCategory(false)} />
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="bookmark-modal relative z-10 p-6 sm:p-8 rounded-2xl w-full max-w-md border border-black/10 dark:border-white/10 shadow-lg GeekTabs-card"
          >
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white mb-1">
              {LINKS_T[language]?.newCategory || LINKS_T.English.newCategory}
            </h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
              {LINKS_T[language]?.createCategoryDesc || LINKS_T.English.createCategoryDesc}
            </p>
            <form onSubmit={addCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {LINKS_T[language]?.categoryName || LINKS_T.English.categoryName}
                </label>
                <input
                  autoFocus
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-colors"
                  placeholder={LINKS_T[language]?.placeholderCategory || LINKS_T.English.placeholderCategory}
                />
              </div>
              <div className="flex gap-3 pt-2 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setShowAddCategory(false)}
                  className="flex-1 min-h-[42px] px-4 py-2.5 bg-black/5 dark:bg-white/5 word-color rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors font-medium cursor-pointer"
                >
                  {LINKS_T[language]?.cancel || LINKS_T.English.cancel}
                </button>
                <button
                  type="submit"
                  style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                  className="official-primary-btn flex-1 min-h-[42px] px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white !text-white rounded-lg font-medium transition-colors cursor-pointer"
                >
                  {LINKS_T[language]?.create || LINKS_T.English.create}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      {/* Edit / Delete Category Modal */}
      {editingCategoryId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/45" onClick={() => setEditingCategoryId(null)} />
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="bookmark-modal relative z-10 p-6 sm:p-8 rounded-2xl w-full max-w-md border border-black/10 dark:border-white/10 shadow-lg GeekTabs-card"
          >
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight word-color mb-1">
              {LINKS_T[language]?.editCategoryTitle || LINKS_T.English.editCategoryTitle}
            </h2>
            <p className="text-xs font-medium word-color opacity-60 mb-6">
              {LINKS_T[language]?.editCategoryDesc || LINKS_T.English.editCategoryDesc}
            </p>
            <form onSubmit={saveCategoryEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium word-color opacity-70 mb-1.5">
                  {LINKS_T[language]?.categoryName || LINKS_T.English.categoryName}
                </label>
                <input
                  autoFocus
                  type="text"
                  value={editCategoryName}
                  onChange={(e) => setEditCategoryName(e.target.value)}
                  className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm word-color focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-colors"
                  placeholder={LINKS_T[language]?.placeholderCategory || LINKS_T.English.placeholderCategory}
                />
              </div>
              <div className={`flex flex-col-reverse sm:grid ${categories.length > 1 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-2.5 pt-2 text-sm font-medium`}>
                {categories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCategory(editingCategoryId)}
                    style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                    className="w-full h-[42px] min-h-[42px] px-3 bg-red-600 hover:bg-red-700 text-white !text-white rounded-lg transition-colors font-medium cursor-pointer flex items-center justify-center text-center whitespace-nowrap truncate"
                  >
                    {LINKS_T[language]?.delete || LINKS_T.English.delete}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditingCategoryId(null)}
                  className="w-full h-[42px] min-h-[42px] px-3 bg-black/5 dark:bg-white/5 word-color rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors font-medium cursor-pointer flex items-center justify-center text-center whitespace-nowrap truncate"
                >
                  {LINKS_T[language]?.cancel || LINKS_T.English.cancel}
                </button>
                <button
                  type="submit"
                  disabled={!editCategoryName.trim()}
                  style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                  className="official-primary-btn w-full h-[42px] min-h-[42px] px-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white !text-white rounded-lg font-medium transition-colors cursor-pointer flex items-center justify-center text-center whitespace-nowrap truncate"
                >
                  {LINKS_T[language]?.save || LINKS_T.English.save}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit / Delete Bookmark Modal */}
      {editingLinkId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/45" onClick={() => setEditingLinkId(null)} />
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="bookmark-modal relative z-10 p-6 sm:p-8 rounded-2xl w-full max-w-md border border-black/10 dark:border-white/10 shadow-lg GeekTabs-card"
          >
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight word-color mb-1">
              {LINKS_T[language]?.editBookmarkTitle || LINKS_T.English.editBookmarkTitle}
            </h2>
            <p className="text-xs font-medium word-color opacity-60 mb-6">
              {getCategoryDisplayName(activeCategory, language)}
            </p>
            <form onSubmit={saveLinkEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium word-color opacity-70 mb-1.5">
                  {LINKS_T[language]?.titleLabel || LINKS_T.English.titleLabel}
                </label>
                <input
                  autoFocus
                  type="text"
                  value={editLinkTitle}
                  onChange={(e) => setEditLinkTitle(e.target.value)}
                  className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm word-color focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-colors"
                  placeholder={LINKS_T[language]?.placeholderTitle || LINKS_T.English.placeholderTitle}
                />
              </div>
              <div>
                <label className="block text-xs font-medium word-color opacity-70 mb-1.5">
                  {LINKS_T[language]?.urlLabel || LINKS_T.English.urlLabel}
                </label>
                <input
                  type="text"
                  value={editLinkUrl}
                  onChange={(e) => setEditLinkUrl(e.target.value)}
                  className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm word-color focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-colors"
                  placeholder={LINKS_T[language]?.placeholderUrl || LINKS_T.English.placeholderUrl}
                />
              </div>
              <div className="flex flex-col-reverse sm:grid sm:grid-cols-3 gap-2.5 pt-2 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => removeLink(editingLinkId)}
                  style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                  className="w-full h-[42px] min-h-[42px] px-3 bg-red-600 hover:bg-red-700 text-white !text-white rounded-lg transition-colors font-medium cursor-pointer flex items-center justify-center text-center whitespace-nowrap truncate"
                >
                  {LINKS_T[language]?.delete || LINKS_T.English.delete}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingLinkId(null)}
                  className="w-full h-[42px] min-h-[42px] px-3 bg-black/5 dark:bg-white/5 word-color rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors font-medium cursor-pointer flex items-center justify-center text-center whitespace-nowrap truncate"
                >
                  {LINKS_T[language]?.cancel || LINKS_T.English.cancel}
                </button>
                <button
                  type="submit"
                  disabled={!editLinkTitle.trim() || !editLinkUrl.trim()}
                  style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                  className="official-primary-btn w-full h-[42px] min-h-[42px] px-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white !text-white rounded-lg font-medium transition-colors cursor-pointer flex items-center justify-center text-center whitespace-nowrap truncate"
                >
                  {LINKS_T[language]?.save || LINKS_T.English.save}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
