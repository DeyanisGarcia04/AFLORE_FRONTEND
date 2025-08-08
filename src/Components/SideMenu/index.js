// src/Components/Sidebar.js
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GoOrganization } from 'react-icons/go';
import {MdKeyboardArrowDown} from 'react-icons/md';
import './Sidebar.css'
import { GiOrganigram } from 'react-icons/gi';
import { FaHouseUser, FaUserPlus, FaUsers } from 'react-icons/fa';
import { PiBuildingApartmentFill, PiUserListFill } from 'react-icons/pi';
import { FaBookBookmark } from 'react-icons/fa6';
import { BiSolidReport } from 'react-icons/bi';
import { CiLogout } from "react-icons/ci";
import { IoBookmarkOutline } from "react-icons/io5";

function SideMenu({ isVisitor, isAdmin, isSecretaria, onLogout }) {
  const [activeMenu, setActiveMenu] = useState(null);

  const fullMenuItems = [
    { title: "Asignar Rol", icon: <FaUserPlus />, path: "/asignarRol" },
    { title: "Organismos", icon: <GiOrganigram />, path: "/organismo" },
    {
      title: "Entidades", 
      icon: <GoOrganization />,
      subItems: [
        { title: "Adicionar", path: "/entidades/add" },
        { title: "Modificar/Eliminar", path: "/entidades/me" },
      ]
    },
    {
      title: "Empleadores",
      icon: <FaUsers />,
      subItems: [
        { title: "Adicionar", path: "/empleadores/add" },
        { title: "Modificar/Eliminar", path: "/empleadores/me" },
      ]
    },
    { title: "Facultades", icon: <PiBuildingApartmentFill />, path: "/facultades" },
    { title: "Carreras", icon: <FaBookBookmark />, path: "/carreras" },
    { title: "Tipos de Curso", icon: <IoBookmarkOutline />, path: "/tipoCurso" },
    {
      title: "Egresados",
      icon: <PiUserListFill />,
      subItems: [
        { title: "Adicionar Manualmente", path: "/egresados/addM" },
        { title: 'Importar', path: '/egresados/addI' },
        { title: "Modificar/Eliminar", path: "/egresados/me" }
      ]
    },
    { title: "Ubicación Laboral", icon: <FaHouseUser />, path: "/ubicacionLaboral/add" },
    {
      title: "Reportes",
      icon: <BiSolidReport />,
      subItems: [
        { title: "Entidades con más egresados", path: "/reporte/entCantEg" },
        { title: "Egresados por año y carrera", path: "/reporte/egAñoCarr" },
        { title: "Egresado currículum", path: "/reporte/egCur" },
      ]
    },
    { title: 'Cerrar Sesión', icon: <CiLogout />, action: onLogout }
  ];

  const SecMenuItems = [
    { title: "Organismos", icon: <GiOrganigram />, path: "/organismo" },
    {
      title: "Entidades", 
      icon: <GoOrganization />,
      subItems: [
        { title: "Adicionar", path: "/entidades/add" },
        { title: "Modificar/Eliminar", path: "/entidades/me" },
      ]
    },
    {
      title: "Empleadores",
      icon: <FaUsers />,
      subItems: [
        { title: "Adicionar", path: "/empleadores/add" },
        { title: "Modificar/Eliminar", path: "/empleadores/me" },
      ]
    },
    { title: "Carreras", icon: <FaBookBookmark />, path: "/carreras" },
    { title: "Tipos de Curso", icon: <IoBookmarkOutline />, path: "/tipoCurso" },
    {
      title: "Egresados",
      icon: <PiUserListFill />,
      subItems: [
        { title: "Adicionar Manualmente", path: "/egresados/addM" },
        { title: 'Importar', path: '/egresados/addI' },
        { title: "Modificar/Eliminar", path: "/egresados/me" }
      ]
    },
    { title: "Ubicación Laboral", icon: <FaHouseUser />, path: "/ubicacionLaboral/add" },
    {
      title: "Reportes",
      icon: <BiSolidReport />,
      subItems: [
        { title: "Entidades con más egresados", path: "/reporte/entCantEg" },
        { title: "Egresados por año y carrera", path: "/reporte/egAñoCarr" },
        { title: "Egresado currículum", path: "/reporte/egCur" },
      ]
    },
    { title: 'Cerrar Sesión', icon: <CiLogout />, action: onLogout }
  ];

  const visitorMenuItems = [
    {
      title: "Reportes",
      icon: <BiSolidReport />,
      subItems: [
        { title: "Entidades con más egresados", path: "/reporte/entCantEg" },
        { title: "Egresados por año y carrera", path: "/reporte/egAñoCarr" },
        { title: "Egresado currículum", path: "/reporte/egCur" },
      ]
    },
    { title: 'Volver al Login', icon: <CiLogout />, action: onLogout }
  ];

  let menuItems = [];
  
  if (isVisitor) {
    menuItems = visitorMenuItems;
  } else if (isAdmin) {
    menuItems = fullMenuItems;
  } else if (isSecretaria) {
    menuItems = SecMenuItems;
  } else {
    menuItems = [{ title: 'Cerrar Sesión', icon: <CiLogout />, action: onLogout }];
  }

  const handleToggle = (title) => {
    setActiveMenu(activeMenu === title ? null : title);
  };

  return (
    <div className="sidebar">
      {menuItems.map((item) => (
        <div key={item.title} className={`sidebar-item ${activeMenu === item.title ? 'open' : ''}`}>
          <div className="sidebar-title"
            onClick={() => {
              if (item.subItems) {
                handleToggle(item.title);
              } else if (item.action) {
                item.action();
              }
            }}
            role="button"
            tabIndex={0}
          >
            <span>
              {item.icon}
              {item.path ? (
                <Link to={item.path}>{item.title}</Link>
              ) : (
                <span className="action-item">{item.title}</span>
              )}
              {item.subItems && (
                <MdKeyboardArrowDown className={`arrow-icon ${activeMenu === item.title ? 'arrow-activate' : ''}`}/>
              )}
            </span>
          </div>
          
          {item.subItems && activeMenu === item.title && (
            <div className="sidebar-content">
              {item.subItems.map((subItem) => (
                <Link key={subItem.title} to={subItem.path} className="sidebar-subitem">
                  {subItem.icon}
                  {subItem.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default SideMenu;
