export default function Footer() {
  return (
    <footer className="bg-white mt-6">
      <div className="container mx-auto p-4 flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
        <p>&copy; {new Date().getFullYear()} pro0039</p>
        <div className="flex gap-3 items-center">
          <button className="btn">EN</button>
          <a className="link" href="#">Contact</a>
          <div className="flex gap-2">
            <a className="link" href="#">Twitter</a>
            <a className="link" href="#">Facebook</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
