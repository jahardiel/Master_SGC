from PIL import Image

img_path = r"C:\Users\165535\.gemini\antigravity-ide\brain\6b629d98-910e-459e-af28-44c0c55070a1\.user_uploaded\media_1790272796212.png"
img = Image.open(img_path)

# Crop the middle section around "Efectuado por:"
# Image dimensions:
width, height = img.size
print(f"Dimensions: {width}x{height}")

# Crop y between 25% and 40%
crop_area = (int(width * 0.5), int(height * 0.28), int(width * 0.98), int(height * 0.38))
cropped = img.crop(crop_area)
cropped.save(r"C:\Users\165535\.gemini\antigravity-ide\brain\6b629d98-910e-459e-af28-44c0c55070a1\scratch\efectuado_por.png")
print("Saved cropped image")
