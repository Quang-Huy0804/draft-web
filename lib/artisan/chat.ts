export type ChatMessage = { id: string; conversation: string; text: string; sent: boolean; time: string; createdAt?: number; files: File[] };
export const contacts = [
  { id: 'mai', category: 'Khách hàng', name: 'Mai Anh', text: 'Chào xưởng, bình sen men lam có những kích thước nào ạ?' },
  { id: 'moc', category: 'Khách hàng', name: 'Trà quán Mộc', text: 'Bên mình còn bộ ấm chén men lam không ạ?' },
  { id: 'trang', category: 'Khách hàng', name: 'Minh Trang', text: 'Chất men hỏa biến có bền không ạ?' },
  { id: 'nam', category: 'Khách hàng', name: 'Hoàng Nam', text: 'Cho mình báo giá lô bát tô 20 chiếc nhé.' },
  { id: 'admin', category: 'Admin', name: 'Admin Bát Tràng', text: 'Chào xưởng! Anh chị cần hỗ trợ thông tin gì hôm nay?' },
  { id: 'support', category: 'Admin', name: 'Hỗ trợ gian hàng', text: 'Xưởng có thể gửi thông tin sản phẩm để được hỗ trợ nhé.' },
  { id: 'sen', category: 'Nhóm', name: 'Nghệ nhân men lam', text: 'Mọi người chia sẻ mẫu hoa sen mới nhé!' },
  { id: 'lo', category: 'Nhóm', name: 'Chia sẻ kỹ thuật nung', text: 'Tuần này ai có lịch nung chung không?' },
  { id: 'lang', category: 'Nhóm', name: 'Làng gốm Bát Tràng', text: 'Chào mừng các nghệ nhân đến với nhóm!' },
];
export const seedMessages: ChatMessage[] = [...contacts.map(c => ({ id: `seed-${c.id}`, conversation: c.id, text: c.text, sent: false, time: '09:12', files: [] })), { id: 'seed-reply', conversation: 'mai', text: 'Chào chị, xưởng có hai cỡ cao 20 cm và 25 cm ạ.', sent: true, time: '09:15', files: [] }, { id: 'seed-last', conversation: 'mai', text: 'Mình lấy mẫu cao 25 cm nhé.', sent: false, time: '09:18', files: [] }];
export function openChat(): Promise<IDBDatabase> { return new Promise((resolve, reject) => { const request = indexedDB.open('bat-trang-chat', 1); request.onupgradeneeded = () => request.result.createObjectStore('messages', { keyPath: 'id' }); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
export function readMessages(db: IDBDatabase): Promise<ChatMessage[]> { return new Promise((resolve, reject) => { const request = db.transaction('messages').objectStore('messages').getAll(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
export function storeMessage(db: IDBDatabase, message: ChatMessage): Promise<void> { return new Promise((resolve, reject) => { const tx = db.transaction('messages', 'readwrite'); tx.objectStore('messages').add(message); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); }); }
