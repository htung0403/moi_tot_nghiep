# DESIGN.MD — Hệ Thống Thiết Kế Thư Mời Tốt Nghiệp
> **Concept:** *"Nostalgic Modernism"* (Hiện đại mang âm hưởng hoài niệm)  
> **Cảm hứng:** Phong cách tái định vị thương hiệu Vinamilk (Est. 1976) — Táo bạo, rực rỡ, tối giản nhưng đậm chất di sản và giàu tính cá nhân hóa.

---

## 1. Tinh Thần Thiết Kế (Art Direction)
* **Từ khóa cốt lõi:** Táo bạo (*Bold*), Chân thật (*Authentic*), Hoài niệm hiện đại (*Nostalgic Modern*), Vui tươi (*Playful*).
* **Nguyên tắc vàng:** **Phẳng (Flat Design) tuyệt đối.** Không sử dụng hiệu ứng đổ bóng (drop shadow), chuyển sắc (gradient) bóng bẩy hay họa tiết 3D phức tạp. Mọi chiều sâu thị giác đều được tạo ra từ **độ tương phản màu sắc (Color Blocking)** và **tỷ lệ kích thước chữ (Typography Scale)**.

---

## 2. Hệ Thống Màu Sắc (Color Palette)
Sử dụng bảng màu có độ bão hòa cao, tương phản mạnh giữa nền và chữ để tạo hiệu ứng thị giác ấn tượng ngay từ cái nhìn đầu tiên.

### Màu chủ đạo (Core Colors) — *Bắt buộc dùng làm nền/chữ chính*
| Tên màu | Mã Hex | Vai trò trong thiệp |
| :--- | :--- | :--- |
| **Xanh Rực Rỡ (Vibrant Blue)** | `#0213B0` | Màu nền chính (bìa trước) hoặc màu chữ chủ đạo trên nền kem. |
| **Kem Sữa (Sweet Cream)** | `#FFFFF1` | Màu nền nội dung (tạo cảm giác ấm áp, retro hơn trắng tinh `#FFFFFF`). |

### Màu nhấn nhiệt đới (Accent Colors) — *Chọn 1–2 màu làm điểm nhấn phụ*
| Tên màu | Mã Hex | Gợi ý ứng dụng |
| :--- | :--- | :--- |
| **Vàng Nắng / Trứng Muối** | `#FFD400` | Viền tem, nhãn dán (sticker), chữ nổi bật (`CONGRATS!`). |
| **Đỏ / Hồng Thanh Long** | `#F2385A` | Dấu ấn năm tốt nghiệp, họa tiết trái tim/dấu cười, nút RSVP. |
| **Xanh Lá Chuối / Cốm** | `#00B14F` | Họa tiết trang trí nhỏ, thẻ chỉ dẫn địa điểm. |
| **Cam Rực** | `#FF6A00` | Các tag thông tin phụ (Dresscode, Giờ đón khách). |

---

## 3. Hệ Thống Typography (Kiểu Chữ)
Vì bộ font độc quyền *VNM Sans* không phát hành công khai rộng rãi, bạn có thể sử dụng các font Việt hóa thay thế có tinh thần tương đương (nét dày, vuông vức, hoài niệm kết hợp hiện đại).

### Phân cấp kiểu chữ (Type Hierarchy)
1. **Wordmark / Tên Nhân Vật Chính (Tương tự logo Vinamilk):**
   * *Đặc điểm:* Chữ viết tay nét đậm, bo tròn mềm mại, mang tính cá nhân hóa cao (đặt ở giữa, chiếm 60–70% chiều ngang mặt bìa).
   * *Font gợi ý:* **Playfair Display Black**, **Recoleta Bold**, **Bricolage Grotesque ExtraBold** (kèm chỉnh tay dấu chấm chữ `i` thành nét cười hoặc mũ cử nhân).
   * *Chi tiết di sản:* Đặt dòng chữ nhỏ `Class of 2026` hoặc `Est. [Năm sinh]` ngay góc dưới bên phải tên của bạn.
2. **Tiêu đề lớn (Headlines — `THƯ MỜI TỐT NGHIỆP`, `GRADUATION`):**
   * *Đặc điểm:* Chữ in hoa (ALL CAPS), nét dày, khoảng cách chữ hơi sát (`letter-spacing: -0.02em`), tạo thành khối chữ chắc chắn.
   * *Font gợi ý:* **Oswald Bold**, **Anton**, hoặc **Barlow Condensed ExtraBold**.
3. **Thông tin chính & Nội dung (Body Text — Thời gian, Địa điểm, Lời nhắn):**
   * *Đặc điểm:* Dễ đọc, gọn gàng, tối giản.
   * *Font gợi ý:* **Be Vietnam Pro** (Medium / Bold) hoặc **Plus Jakarta Sans**.

---

## 4. Họa Tiết & Chi Tiết Đồ Họa (Graphic Elements)
* **Khung viền con tem (Stamp Border):** Dùng làm khung viền bao quanh mặt thiệp hoặc khung bọc ảnh chân dung tốt nghiệp.
* **Họa tiết hình học tối giản:** Các đường ziczac, tam giác đều, hình thoi hoặc chấm bi xếp thành dải ngang (lấy cảm hứng từ họa tiết dệt/áp phích thập niên 70).
* **Minh họa vẽ tay (Hand-drawn Doodles):** Đường nét đơn sắc, độ dày nét đều (`stroke: 2px–3px`). Chủ đề gợi ý: mũ cử nhân, bằng tốt nghiệp, cốc trà sữa, máy ảnh, hoa hướng dương.
* **Xử lý ảnh chân dung:** Chụp ánh sáng tự nhiên, biểu cảm tươi tắn/táo bạo. Có thể cắt nền (cut-out) rồi đặt lên nền màu phẳng (`#FFD400` hoặc `#F2385A`) hoặc đóng khung hình vòm/chữ nhật bo góc nhẹ.

---

## 5. Quy Chuẩn Bố Cục (Layout & Grid)
Áp dụng cho thiệp đứng kích thước tiêu chuẩn **10 x 15 cm** (A6) hoặc **1080 x 1920 px** (gửi online qua điện thoại).

### Mặt 1: Bìa Trước (Gây ấn tượng mạnh)
* **Nền:** Xanh Rực Rỡ (`#0213B0`).
* **Viền:** Đường viền mảnh màu Kem Sữa (`#FFFFF1`) cách mép `16px`.
* **Trên cùng:** Dòng chữ nhỏ căn giữa: `TRÂN TRỌNG KÍNH MỜI • LỄ TỐT NGHIỆP`.
* **Trung tâm:** Tên của bạn cỡ cực đại (Wordmark) màu Kem Sữa + nhãn `Class of 2026` ở góc dưới.
* **Phía dưới:** 1 dải họa tiết ziczac màu Vàng (`#FFD400`) hoặc biểu tượng mũ cử nhân tối giản.

### Mặt 2: Thông Tin Chi Tiết (Rõ ràng, theo hệ lưới mô-đun)
* **Nền:** Kem Sữa (`#FFFFF1`).
* **Chia khối (Grid):** Sử dụng các đường kẻ ngang/dọc màu Xanh (`#0213B0`, độ dày `1.5px` – `2px`) để chia thông tin thành các ô chữ nhật gọn gàng:
  * **Ô 1 (Lời mở đầu):** Lời mời ngắn gọn, thân thiện (2–3 dòng).
  * **Ô 2 (Thời gian & Ngày tháng):** Cỡ chữ lớn, in đậm ngày và giờ.
  * **Ô 3 (Địa điểm):** Tên trường, hội trường/phòng, địa chỉ cụ thể (có thể kèm mã QR dẫn tới Google Maps).
  * **Ô 4 (Ghi chú vui):** `Dresscode` / `Số điện thoại liên hệ` / `RSVP`.

---

## 6. Danh Sách Kiểm Tra Trước Khi Xuất File (Checklist)
- [ ] Không có hiệu ứng đổ bóng (shadow) hay làm mờ (blur).
- [ ] Tối đa 4 màu trên cùng một mặt thiệp (luôn giữ `#0213B0` và `#FFFFF1` làm chủ đạo).
- [ ] Các dấu tiếng Việt hiển thị sắc nét, không bị chồng lấn lên dòng chữ phía trên.
- [ ] Nếu in ấn: chuyển hệ màu sang **CMYK**, chừa lề xén (bleed) tối thiểu `3mm`, chọn giấy mỹ thuật bề mặt nhám (như giấy Couche mờ hoặc Conqueror/Ford) để giữ đúng chất "hoài niệm".