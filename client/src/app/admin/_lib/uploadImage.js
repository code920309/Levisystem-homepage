import { saveImage } from "../actions";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_BYTES = 10 * 1024 * 1024; // 서버(application.properties)와 같은 값

/** 이미지 파일을 올리고 주소를 돌려줍니다. 실패하면 화면에 보여도 되는 문장으로 오류를 던집니다. */
export async function uploadImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("JPG, PNG, GIF, WEBP 이미지만 올릴 수 있습니다.");
  if (file.size > MAX_BYTES) throw new Error("이미지는 10MB 이하만 올릴 수 있습니다.");
  const form = new FormData();
  form.append("file", file);
  let result;
  try {
    result = await saveImage(form);
  } catch {
    throw new Error("이미지를 올리지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.");
  }
  if (result.error) throw new Error(result.error);
  return result.url;
}
