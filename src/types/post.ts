export interface Post {
  id: number;
  text: string;
  imageUrl: string | null;
  createdAt: string;
}

export interface PostRequest {
  text: string;
}
