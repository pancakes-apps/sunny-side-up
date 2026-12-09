export type AppNotification = {
    id: string;
    title: string;
    message: string;
    createdAt: number;  // when it happened (ms since epoch)
    read: boolean;
}
