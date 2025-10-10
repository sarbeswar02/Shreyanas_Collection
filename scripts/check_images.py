import os
from PIL import Image

def check_images(directory):
    errors = []
    for filename in os.listdir(directory):
        if filename.lower().endswith('.png'):
            path = os.path.join(directory, filename)
            try:
                with Image.open(path) as img:
                    img.verify()
            except Exception as e:
                errors.append((filename, str(e)))
    return errors

if __name__ == "__main__":
    folder = os.path.join(os.path.dirname(__file__), '../assets/images')
    result = check_images(folder)
    if result:
        print("Corrupted or invalid PNG files found:")
        for fname, err in result:
            print(f"{fname}: {err}")
    else:
        print("All PNG files are valid.")
