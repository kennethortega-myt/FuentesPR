package pe.gob.onpe.consultaopbackend.security.utils;

import com.google.gson.GsonBuilder;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import pe.gob.onpe.consultaopbackend.security.jwt.JwtAuthentication;
import pe.gob.onpe.consultaopbackend.security.jwt.JwtConstant;

import java.net.InetAddress;
import java.net.UnknownHostException;

@Slf4j
public class Util {

    private final Logger LOG = LoggerFactory.getLogger(this.getClass().getName());

    public JwtAuthentication infoPC(HttpServletRequest request) {
        try {
            JwtAuthentication jwt = new JwtAuthentication();

            LOG.info("JwtAuthentication -->  1 infoPC");

            String ipAddress = request.getHeader("X-FORWARDED-FOR");
            if (ipAddress == null) {
                ipAddress = request.getRemoteAddr();  // IP
            }
            LOG.info("JwtAuthentication -->  2 {}", ipAddress);

//            InetAddress addr = InetAddress.getByName(ipAddress);  // DOMAIN NAME from IP
//            String host = addr.getHostName();
//            jwt.setIp(ipAddress);
//            jwt.setMac(host);
            if (ipAddress != null) {
                int ipAddressSeparador = ipAddress.indexOf(",");
                if (ipAddressSeparador >= 0) {
                    ipAddress = ipAddress.substring(0, ipAddressSeparador);
                }
                //
                InetAddress addr = InetAddress.getByName(ipAddress);  // DOMAIN NAME from IP
                String host = addr.getHostName();
                //jwt.setIp(ipAddress);
                //jwt.setMac(host);
                jwt.setIp("127.0.0.0");
                jwt.setMac("onpe.gob.pe");
            }

            LOG.info("JwtAuthentication -->  3 {}", jwt.getMac());
            //
            String userAgent = request.getHeader("User-Agent");
            String os = "";
            String browser = "";
            jwt.setAgente(userAgent);
            if (userAgent.toLowerCase().indexOf("windows") >= 0) {
                os = "windows";
            } else if (userAgent.toLowerCase().indexOf("android") >= 0) {
                os = "android";
            } else if (userAgent.toLowerCase().indexOf("iphone") >= 0) {
                os = "iphone";
            } else if (userAgent.toLowerCase().indexOf("x11") >= 0) {
                os = "Unix";
            } else {
                os = "Desconocido";
            }

            LOG.info("JwtAuthentication -->  4 os {}", os);

            String user = userAgent.toLowerCase();

            LOG.info("JwtAuthentication -->  5 user {}", user);

            if (user.contains("msie")) {
                String substring = userAgent.substring(userAgent.indexOf("MSIE")).split(";")[0];
                browser = substring.split(" ")[0].replace("MSIE", "IE") + "-" + substring.split(" ")[1];
            } else if (user.contains("safari") && user.contains("version")) {
                browser = (userAgent.substring(userAgent.indexOf("Safari")).split(" ")[0]).split("/")[0] + "-" + (userAgent.substring(userAgent.indexOf("Version")).split(" ")[0]).split("/")[1];
            } else if (user.contains("opr") || user.contains("opera")) {
                if (user.contains("opera")) {
                    browser = (userAgent.substring(userAgent.indexOf("Opera")).split(" ")[0]).split("/")[0] + "-" + (userAgent.substring(userAgent.indexOf("Version")).split(" ")[0]).split("/")[1];
                } else if (user.contains("opr")) {
                    browser = ((userAgent.substring(userAgent.indexOf("OPR")).split(" ")[0]).replace("/", "-")).replace("OPR", "Opera");
                }
            } else if (user.contains("chrome")) {
                browser = (userAgent.substring(userAgent.indexOf("Chrome")).split(" ")[0]).replace("/", "-");
            } else if ((user.indexOf("mozilla/7.0") > -1) || (user.indexOf("netscape6") != -1) || (user.indexOf("mozilla/4.7") != -1) || (user.indexOf("mozilla/4.78") != -1) || (user.indexOf("mozilla/4.08") != -1) || (user.indexOf("mozilla/3") != -1)) {
                //browser=(userAgent.substring(userAgent.indexOf("MSIE")).split(" ")[0]).replace("/", "-");
                browser = "Netscape-?";
            } else if (user.contains("firefox")) {
                browser = (userAgent.substring(userAgent.indexOf("Firefox")).split(" ")[0]).replace("/", "-");
            } else if (user.contains("rv")) {
                browser = "IE-" + user.substring(user.indexOf("rv") + 3, user.indexOf(")"));
            } else {
                browser = "UnKnown";
            }
            LOG.info("JwtAuthentication -->  6 browser {}", browser);

            jwt.setBrowser(browser);

            return jwt;
        } catch (UnknownHostException ex) {
            return null;
        }
    }


    public String encryJson(Object object) {
        try {
            CryptoUtils c = CryptoUtils.getInstance(JwtConstant.keyValidator);
            return c.encrypt(new GsonBuilder().setDateFormat("yyyy-MM-dd hh:mm:ss").create().toJson(object));
        } catch (Exception e) {
            log.error("error encryJson: ",e);
            return "";
        }
    }


}
