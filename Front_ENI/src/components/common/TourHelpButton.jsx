import React from "react";
import { useLocation } from "react-router-dom";
import { iniciarTourPorRuta, tieneTourParaRuta } from "../../utils/tours";
import "../../styles/components/TourHelp.css";

export default function TourHelpButton() {
  const { pathname } = useLocation();

  if (!tieneTourParaRuta(pathname)) {
    return null;
  }

  return (
    <button
      type="button"
      className="btn-tour"
      onClick={() => iniciarTourPorRuta(pathname)}
      title="Ver guía de uso"
      aria-label="Abrir guía de ayuda"
    >
      <span className="btn-tour-icon bi bi-question-circle" aria-hidden="true"></span>
      <span className="btn-tour-text">Ayuda</span>
    </button>
  );
}
